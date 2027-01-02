"use client";

import { cn } from "@/lib/utils";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import DOMPurify from "dompurify"; // Browser only: the isomorphic version loads jsdom, which crashes on Vercel
import { useTranslations } from "next-intl";
import { documentName } from "@/lib/documents";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  pending?: boolean;
  error?: boolean;
  /** The stream was lost before the answer finished. */
  interrupted?: boolean;
  sources?: any[];
  /** The latest message: on wide screens its full source list is shown next to it. */
  isLatest?: boolean;
  rating?: 'positive' | 'negative';
  onRate?: (rating: 'positive' | 'negative' | undefined) => void;
}

// Sanitize HTML content to prevent XSS attacks
function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["p", "strong", "em", "ul", "ol", "li", "br", "span", "a", "h1", "h2", "h3", "h4", "blockquote", "code", "pre", "table", "thead", "tbody", "tr", "th", "td"],
    ALLOWED_ATTR: ["href", "target", "rel", "class"],
    // Force all links to open in new tab with security attributes
    FORBID_TAGS: ["script", "iframe", "object", "embed", "form", "input"],
    FORBID_ATTR: ["onerror", "onclick", "onload", "onmouseover"],
  });
}

export function ChatMessage({ role, content, pending, error, interrupted, sources, isLatest, rating, onRate }: ChatMessageProps) {
  const t = useTranslations("chat");
  const isUser = role === "user";

  // F-03: Per-message feedback, kept with the message so it survives a reload
  const handleFeedback = async (newRating: 'positive' | 'negative') => {
    if (rating) return;
    onRate?.(newRating);
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: newRating, preview: content.slice(0, 300) }),
      });
      if (!response.ok) throw new Error(`Status ${response.status}`);
    } catch (e) {
      onRate?.(undefined);
      console.error('[feedback] Failed to submit:', e);
    }
  };

  // For user messages, escape HTML entirely; for assistant, sanitize allowed HTML
  const safeContent = isUser 
    ? content.replace(/</g, "&lt;").replace(/>/g, "&gt;")
    : sanitizeHtml(content);

  if (isUser) {
    return (
      <div className="arrive">
        <p className="sr-only">{t("you")}</p>
        <div
          className="chat-message-content w-fit max-w-full rounded-xl bg-accent px-5 py-3.5 text-lg font-semibold"
          dangerouslySetInnerHTML={{ __html: safeContent }}
        />
      </div>
    );
  }

  if (error) {
    return (
      <div role={isLatest ? "alert" : undefined} className="rounded-xl border border-destructive/40 px-5 py-4 text-destructive">
        {interrupted ? (
          <p className="chat-message-content">{t("errorInterrupted")}</p>
        ) : (
          <div className="chat-message-content" dangerouslySetInnerHTML={{ __html: safeContent }} />
        )}
      </div>
    );
  }

  const ratingClass = (value: 'positive' | 'negative') =>
    cn(
      "inline-flex size-11 items-center justify-center rounded-lg transition-colors duration-150 aria-disabled:cursor-default",
      rating === value
        ? "bg-primary text-primary-foreground"
        : cn("text-muted-foreground", rating ? "opacity-40" : "cursor-pointer hover:bg-accent hover:text-foreground")
    );

  return (
    <div aria-busy={pending}>
      <p className="text-sm font-semibold text-muted-foreground">{t("ai")}</p>
      {sources && sources.length > 0 && (
        <p className={cn("text-sm text-muted-foreground wrap-anywhere", isLatest && "xl:hidden")}>
          {t("sources")}:{" "}
          {sources.map((source, index) => (
            <span key={source.title}>
              {index > 0 && ", "}
              {source.fileUrl ? (
                <a href={source.fileUrl} target="_blank" rel="noreferrer" className="inline-block py-1 font-semibold text-foreground underline">
                  {documentName(source.title)}
                </a>
              ) : (
                documentName(source.title)
              )}
            </span>
          ))}
        </p>
      )}
      {!pending && sources?.length === 0 && (
        <p className="mt-2 rounded-lg border border-warning/50 px-4 py-3 font-semibold text-warning">{t("noSources")}</p>
      )}
      {pending && !content ? (
        <p className="searching-line mt-2 text-lg">{t("searching")}</p>
      ) : (
        <div
          className="chat-message-content mt-2 text-[1.0625rem]"
          dangerouslySetInnerHTML={{ __html: safeContent }}
        />
      )}
      {!pending && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-border pt-2 text-sm text-muted-foreground">
          {/* An answer without a source carries its own warning above */}
          <p>{sources?.length !== 0 && t("verify")}</p>
          {/* F-03: Feedback buttons */}
          <div className="-mr-2 flex items-center">
            <span className="mr-2">{rating ? t("thanks") : t("helpful")}</span>
            <button
              type="button"
              onClick={() => handleFeedback('positive')}
              aria-disabled={!!rating}
              aria-label={t("yes")}
              aria-pressed={rating === 'positive'}
              className={ratingClass('positive')}
            >
              <ThumbsUp className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => handleFeedback('negative')}
              aria-disabled={!!rating}
              aria-label={t("no")}
              aria-pressed={rating === 'negative'}
              className={ratingClass('negative')}
            >
              <ThumbsDown className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
