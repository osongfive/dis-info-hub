import { useState, useEffect, useCallback, useRef } from "react";

export interface Message {
  role: "user" | "assistant";
  content: string;
  summary?: string;
  /** The answer is still being generated. */
  pending?: boolean;
  /** The content is an error notice, not an answer. */
  error?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  sources: any[];
  createdAt: number;
}

const SESSIONS_KEY = "dis-chat-sessions";
const ACTIVE_SESSION_KEY = "dis-active-session";

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function isValidSession(s: any): s is ChatSession {
  return (
    typeof s?.id === "string" &&
    typeof s.title === "string" &&
    Array.isArray(s.messages) &&
    s.messages.every(
      (m: any) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string"
    ) &&
    Array.isArray(s.sources) &&
    s.sources.every((src: any) => src && typeof src === "object")
  );
}

// A message saved as pending lost its stream (reload or closed tab), so a half
// answer must not be shown as a complete one.
function markInterrupted(message: Message): Message {
  if (!message.pending) return message;
  return {
    role: message.role,
    content: "This answer was interrupted. Please ask again.",
    error: true,
  };
}

export function createNewSession(firstMessage?: string): ChatSession {
  return {
    id: generateId(),
    title: firstMessage ? firstMessage.slice(0, 40) : "New Chat",
    messages: [],
    sources: [],
    createdAt: Date.now(),
  };
}

export function useChatSession() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const hasLoaded = useRef(false);

  // Load from local storage, once: a second run (StrictMode, or ?q= leaving the
  // address) would overwrite the chat that was just started.
  useEffect(() => {
    if (hasLoaded.current) return;
    hasLoaded.current = true;

    try {
      const raw = localStorage.getItem(SESSIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const loaded: ChatSession[] = (Array.isArray(parsed) ? parsed : [])
          .filter(isValidSession)
          .map((s) => ({ ...s, messages: s.messages.map(markInterrupted) }));
        if (loaded.length > 0) {
          setSessions(loaded);
          const savedActive = localStorage.getItem(ACTIVE_SESSION_KEY);
          const matchActive = loaded.find((s) => s.id === savedActive);
          setActiveSessionId(matchActive ? matchActive.id : loaded[0].id);
        }
      }
    } catch (e) {
      console.error("Failed to load sessions", e);
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    try {
      if (sessions.length > 0) {
        localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
      }
      if (activeSessionId) {
        localStorage.setItem(ACTIVE_SESSION_KEY, activeSessionId);
      }
    } catch (e) {
      // Storage full or blocked: the chat keeps working, it is just not saved.
      console.warn("Failed to save sessions", e);
    }
  }, [sessions, activeSessionId]);

  const startNewChat = useCallback((firstMessage?: string) => {
    const session = createNewSession(firstMessage);
    setSessions((prev) => [session, ...prev]);
    setActiveSessionId(session.id);
    return session;
  }, []);

  const switchSession = useCallback((id: string) => {
    setActiveSessionId(id);
  }, []);

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (activeSessionId === id) {
        setActiveSessionId(next.length > 0 ? next[0].id : null);
      }
      if (next.length === 0) {
        try {
          localStorage.removeItem(SESSIONS_KEY);
          localStorage.removeItem(ACTIVE_SESSION_KEY);
        } catch (e) {
          console.warn("Failed to clear sessions", e);
        }
      }
      return next;
    });
  }, [activeSessionId]);

  const updateActiveSession = useCallback((updates: Partial<ChatSession>) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === activeSessionId ? { ...s, ...updates } : s))
    );
  }, [activeSessionId]);

  const updateSessionById = useCallback((id: string, updates: Partial<ChatSession> | ((s: ChatSession) => ChatSession)) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        if (typeof updates === "function") return updates(s);
        return { ...s, ...updates };
      })
    );
  }, []);

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;

  return {
    sessions,
    setSessions,
    activeSession,
    activeSessionId,
    setActiveSessionId,
    startNewChat,
    switchSession,
    deleteSession,
    updateActiveSession,
    updateSessionById,
  };
}
