"use client";

import { Navbar } from "@/components/navbar";
import { PrivacyBanner } from "@/components/privacy-banner";
import { ChatMessage } from "@/components/chat-message";
import { SourceCard } from "@/components/source-card";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ArrowRight, MessagesSquare, Plus, Trash2 } from "lucide-react";
import { useState, useEffect, Suspense, useRef, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { marked } from "marked";
import { sanitizeText } from "@/lib/security";
import { createClient } from "@/lib/supabase/client";
import { DOCUMENT_CATEGORIES } from "@/lib/documents";
import { useChatSession, type Message } from "@/hooks/use-chat-session";
import { cn } from "@/lib/utils";

// Input validation constants
const MAX_INPUT_LENGTH = 500; // Same limit as /api/chat

const STARTERS = ["day.q1", "academics.q1", "rules.q1", "rules.q2", "health.q1", "health.q2"] as const;

// --- Main Component ---
function SearchContent() {
  const t = useTranslations("chat");
  const topics = useTranslations("topics");
  const categoryNames = useTranslations("categories");
  const searchParams = useSearchParams();
  const initialQuery = sanitizeText(searchParams.get("q") || "", MAX_INPUT_LENGTH);

  const {
    sessions,
    activeSession,
    activeSessionId,
    startNewChat,
    switchSession,
    deleteSession,
    updateSessionById,
  } = useChatSession();

  const [input, setInput] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const initialQueryFired = useRef(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const latestTurnRef = useRef<HTMLDivElement>(null);
  const shownSessionId = useRef<string | null>(null);
  const starterUsed = useRef(false);
  const [categories, setCategories] = useState<string[]>([]);
  // Read out by screen readers; the streamed text itself is not
  const [announcement, setAnnouncement] = useState("");

  // Derived state for active session
  const messages = activeSession?.messages ?? [];

  // The latest question and its answer form the last turn.
  const lastQuestion = messages.findLastIndex((m) => m.role === "user");
  const earlier = messages.slice(0, Math.max(lastQuestion, 0));
  const latest = messages.slice(Math.max(lastQuestion, 0));
  const latestAnswer = latest.findLast((m) => m.role === "assistant");

  const sources = latestAnswer?.error ? [] : latestAnswer?.sources ?? [];

  // Bring a new question to the top, so its answer is read from the beginning.
  useEffect(() => {
    const turn = latestTurnRef.current;
    const isNewQuestion = shownSessionId.current === activeSessionId;
    shownSessionId.current = activeSessionId;
    if (!turn) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    turn.scrollIntoView({
      block: "start",
      behavior: isNewQuestion && !reduceMotion ? "smooth" : "instant",
    });
    // A sample question removes its own button, so give keyboard focus a place
    if (starterUsed.current) scrollerRef.current?.focus({ preventScroll: true });
    starterUsed.current = false;
  }, [messages.length, activeSessionId]);

  // Short screens scroll the page, tall ones the message area (see `short:`).
  // Turning the phone switches between them, so find the latest question again.
  useEffect(() => {
    const short = window.matchMedia("(max-height: 30rem)");
    const keepPlace = () => latestTurnRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
    short.addEventListener("change", keepPlace);
    return () => short.removeEventListener("change", keepPlace);
  }, []);

  // Only offer categories that have documents: an empty one can answer nothing.
  useEffect(() => {
    createClient()
      .from("documents")
      .select("category")
      .eq("status", "indexed")
      .then(({ data }) => {
        setCategories(DOCUMENT_CATEGORIES.filter((c) => data?.some((doc) => doc.category === c)));
      });
  }, []);

  // ---- Core Query Logic ----
  const submitQuery = useCallback(async (queryText: string, sessionId?: string) => {
    const targetSessionId = sessionId ?? activeSessionId;
    if (!targetSessionId) return;

    setIsLoading(true);
    setAnnouncement(t("searching"));

    // Optimistically add user message + loading placeholder
    updateSessionById(targetSessionId, (s) => {
      const newMessages = [...s.messages];
      if (newMessages.length === 0 || newMessages[newMessages.length - 1].content !== queryText) {
        newMessages.push({ role: "user", content: queryText });
      }
      newMessages.push({ role: "assistant", content: "", pending: true });
      const title = s.messages.length === 0 ? queryText.slice(0, 40) : s.title;
      return { ...s, title, messages: newMessages };
    });

    let errorText = t("errorSearch");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: queryText, category: selectedCategory }),
      });

      if (!response.ok) {
        let errData;
        try { errData = await response.json(); } catch(e) {}
        // These two tell the user what to do; other errors do not.
        if (response.status === 429) errorText = t("errorTooMany");
        if (response.status === 400) errorText = t("errorQuestion");
        throw new Error((errData && errData.error) || "Failed to search documents.");
      }

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let fullText = "";
      let sources: any[] = [];
      let hasAnswer = false;
      let wasInterrupted = false;
      // U-02: Persist incomplete lines across reader.read() boundaries.
      let lineBuffer = "";

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        // Append the new chunk to the buffer, then split on newlines.
        lineBuffer += decoder.decode(value, { stream: !done });
        const lines = lineBuffer.split('\n');
        // The last element may be an incomplete line — keep it in the buffer
        // until the stream ends.
        lineBuffer = done ? "" : lines.pop() ?? "";
        
        for (const line of lines.filter(l => l.trim() !== '')) {
          try {
            const parsed = JSON.parse(line);
            
            // Handle Cache Hit (Single Payload)
            if (parsed.cached !== undefined && parsed.answer) {
              fullText = parsed.answer;
              sources = parsed.sources || [];
              hasAnswer = true;
              break;
            }
            
            // Handle Stream Events
            if (parsed.type === 'init') {
              sources = parsed.sources || [];
            } else if (parsed.type === 'chunk') {
              fullText += parsed.text;
              if (parsed.text.trim()) hasAnswer = true;
            } else if (parsed.type === 'error') {
              // U-01 complement: surface the server-side stream interruption.
              fullText += `\n\n*${t("errorInterrupted")}*`;
              wasInterrupted = true;
            }
          } catch (e) {
            // Only truly malformed JSON reaches here (not split-line artifacts).
            console.warn('[NDJSON] Skipping unparseable line:', line);
          }
        }
        
        const emptyText = done ? t("errorEmpty") : "";
        const currentHtml = fullText.trim() ? await marked.parse(fullText) : emptyText;
        updateSessionById(targetSessionId, (s) => {
          const newMessages = [...s.messages];
          newMessages[newMessages.length - 1] = {
            role: "assistant",
            content: currentHtml,
            pending: !done,
            error: done && !hasAnswer,
            sources,
          };
          return { ...s, messages: newMessages };
        });
      }
      // An error message announces itself, and another chat may be open by now
      setAnnouncement(
        hasAnswer && shownSessionId.current === targetSessionId
          ? t(wasInterrupted ? "errorInterrupted" : "ready")
          : ""
      );
    } catch (err: any) {
      console.error(err);
      setAnnouncement("");
      updateSessionById(targetSessionId, (s) => {
        const newMessages = [...s.messages];
        newMessages[newMessages.length - 1] = {
          role: "assistant",
          content: errorText,
          error: true,
        };
        return { ...s, messages: newMessages };
      });
    } finally {
      setIsLoading(false);
    }
  }, [activeSessionId, selectedCategory, updateSessionById, t]);

  // Fire initial query from homepage (?q=...)
  useEffect(() => {
    if (initialQuery && !initialQueryFired.current) {
      initialQueryFired.current = true;
      const session = startNewChat(initialQuery);
      setTimeout(() => {
        submitQuery(initialQuery, session.id);
        // Drop ?q= so a reload does not ask again. Next.js syncs this with
        // useSearchParams without remounting the page.
        const url = new URL(window.location.href);
        url.searchParams.delete("q");
        window.history.replaceState(null, "", url);
      }, 0);
    }
  }, [initialQuery, submitQuery, startNewChat]);

  const ask = (question: string) => {
    const sanitized = sanitizeText(question, MAX_INPUT_LENGTH);
    if (!sanitized || isLoading) return;
    submitQuery(sanitized, activeSessionId ?? startNewChat(sanitized).id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || !input.trim()) return;
    ask(input);
    setInput("");
  };

  const onStartNewChat = () => {
    // An empty chat is already a new one.
    if (!activeSession || activeSession.messages.length > 0) startNewChat();
    setSidebarOpen(false);
  };

  const rate = (index: number) => (rating: Message["rating"]) => {
    if (!activeSessionId) return;
    updateSessionById(activeSessionId, (s) => ({
      ...s,
      messages: s.messages.map((m, i) => (i === index ? { ...m, rating } : m)),
    }));
    setAnnouncement(rating ? t("thanks") : "");
  };

  const chatList = (
    <div className="flex min-h-0 flex-1 flex-col">
      <Button onClick={onStartNewChat} className="w-full">
        <Plus aria-hidden />
        {t("newChat")}
      </Button>
      <h2 className="mt-7 font-bold">{t("history")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {sessions.length > 0 ? t("historyNote") : t("historyEmpty")}
      </p>
      <ul className="-mx-2 mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-4">
        {sessions.map((session) => {
          // Chats that have no question yet carry a fixed English title.
          const title = session.messages.length === 0 && session.title === "New Chat" ? t("newChat") : session.title;
          const isActive = session.id === activeSessionId;
          return (
            <li key={session.id} className={cn("flex items-center rounded-lg", isActive ? "bg-accent" : "hover:bg-accent/60")}>
              <button
                type="button"
                aria-current={isActive || undefined}
                onClick={() => {
                  switchSession(session.id);
                  setSidebarOpen(false);
                }}
                className={cn("min-h-11 min-w-0 flex-1 cursor-pointer truncate py-2 pl-3 text-left text-[0.9375rem]", isActive && "font-semibold")}
              >
                {title}
              </button>
              <button
                type="button"
                aria-label={t("delete", { title })}
                onClick={(e) => {
                  // This row is about to go: move keyboard focus to "New chat"
                  e.currentTarget.closest("ul")?.parentElement?.querySelector("button")?.focus();
                  deleteSession(session.id);
                }}
                className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:text-destructive active:text-destructive"
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden short:h-auto short:min-h-dvh short:overflow-visible">
      <p role="status" className="sr-only">{announcement}</p>
      <Navbar />
      <PrivacyBanner inline />
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-72 shrink-0 flex-col border-r border-border bg-secondary px-5 pt-5 lg:flex">
          {chatList}
        </aside>

        <main id="main" className="flex min-w-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center justify-between border-b border-border bg-secondary px-2 sm:px-4 lg:hidden">
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" aria-label={t("openChats")}>
                  <MessagesSquare aria-hidden />
                  {t("chats")}
                </Button>
              </SheetTrigger>
              <SheetContent side="left" closeLabel={t("close")} className="w-[85%] gap-0 px-5 pt-14">
                <SheetTitle className="sr-only">{t("chats")}</SheetTitle>
                <SheetDescription className="sr-only">{t("historyNote")}</SheetDescription>
                {chatList}
              </SheetContent>
            </Sheet>
            <Button variant="ghost" onClick={onStartNewChat}>
              <Plus aria-hidden />
              {t("newChat")}
            </Button>
          </div>

          <div ref={scrollerRef} tabIndex={-1} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none [container-type:size] short:overflow-visible short:[container-type:normal]">
            <div className="mx-auto max-w-[70rem] px-4 sm:px-8">
              {messages.length === 0 ? (
                <div className="max-w-[44rem] py-8 sm:py-14">
                  <h1 className="text-[2rem] leading-tight font-bold tracking-[-0.02em] sm:text-4xl">{t("emptyTitle")}</h1>
                  <p className="mt-2 text-lg text-muted-foreground">{t("emptyText")}</p>
                  <ul className="mt-7 border-b border-border">
                    {STARTERS.map((key) => (
                      <li key={key} className="border-t border-border">
                        <button
                          type="button"
                          onClick={() => { starterUsed.current = true; ask(topics(key)); }}
                          disabled={isLoading}
                          className="group flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 py-3 text-left text-[1.0625rem] font-semibold transition-colors duration-150 hover:bg-secondary active:bg-accent"
                        >
                          {topics(key)}
                          <ArrowRight className="size-5 shrink-0 text-muted-foreground transition-transform duration-150 ease-out group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <>
                  <h1 className="sr-only">{t("title")}</h1>
                  {earlier.length > 0 && (
                    <div className="max-w-[44rem] space-y-7 pt-7 pb-5">
                      {earlier.map((message, index) => (
                        <ChatMessage key={`${activeSessionId}-${index}`} {...message} onRate={rate(index)} />
                      ))}
                    </div>
                  )}
                  <div
                    ref={latestTurnRef}
                    className="grid min-h-[100cqh] content-start gap-x-12 gap-y-8 py-7 xl:grid-cols-[minmax(0,44rem)_1fr]"
                  >
                    <div className="min-w-0 space-y-7">
                      {latest.map((message, index) => (
                        <ChatMessage
                          key={`${activeSessionId}-${earlier.length + index}`}
                          {...message}
                          isLatest
                          onRate={rate(earlier.length + index)}
                        />
                      ))}
                    </div>
                    {sources.length > 0 && (
                      <section aria-labelledby="sources-title" className="min-w-0">
                        <h2 id="sources-title" className="text-xl font-bold">{t("sources")}</h2>
                        <ul className="mt-3">
                          {sources.map((source) => (
                            <SourceCard key={source.title} {...source} />
                          ))}
                        </ul>
                      </section>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="sticky bottom-0 shrink-0 border-t border-border bg-background">
            <div className="mx-auto max-w-[70rem] px-4 py-3 sm:px-8 sm:py-4 short:py-2">
              <form onSubmit={handleSubmit} className="flex h-14 max-w-[44rem] rounded-lg short:h-12 border-2 border-primary outline-offset-2 outline-ring has-[input:focus-visible]:outline-3">
                <input
                  id="chat-input"
                  aria-label={t("inputLabel")}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t("placeholder")}
                  maxLength={MAX_INPUT_LENGTH}
                  autoComplete="off"
                  enterKeyHint="send"
                  className="min-w-0 flex-1 rounded-lg bg-transparent px-4 text-[1.0625rem] text-ellipsis outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="shrink-0 cursor-pointer rounded-r-[0.4375rem] bg-primary px-5 font-bold text-primary-foreground transition-colors duration-150 hover:bg-primary-hover active:bg-ring disabled:cursor-default disabled:bg-muted-foreground sm:px-7"
                >
                  {isLoading ? t("sending") : t("send")}
                </button>
              </form>
              <div className="mt-2 flex max-w-[44rem] short:hidden flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm text-muted-foreground">
                <p>{t("note")}</p>
                {categories.length > 1 && (
                  <label className="flex items-center gap-2">
                    {t("searchIn")}
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="h-9 cursor-pointer rounded-lg border border-input bg-background px-2 text-base text-foreground"
                    >
                      <option value="all">{t("allDocuments")}</option>
                      {categories.map((category) => (
                        <option key={category} value={category}>{categoryNames(category)}</option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="h-dvh" />}>
      <SearchContent />
    </Suspense>
  );
}
