"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

// Input validation constants
const MAX_QUERY_LENGTH = 500;
const SANITIZE_PATTERN = /[<>{}]/g; // Remove potential injection characters

// Sanitize and validate user input
function sanitizeQuery(input: string): string {
  return input
    .trim()
    .slice(0, MAX_QUERY_LENGTH)
    .replace(SANITIZE_PATTERN, "");
}

/** `onPhoto` swaps the navy frame and button for white and court blue. */
export function SearchBar({ className, onPhoto }: { className?: string; onPhoto?: boolean }) {
  const t = useTranslations("home");
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sanitizedQuery = sanitizeQuery(query);
    if (sanitizedQuery) {
      router.push(`/search?q=${encodeURIComponent(sanitizedQuery)}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} role="search" className={className}>
      <div
        className={cn(
          "flex flex-col gap-2.5 sm:h-19 short:sm:h-14 sm:flex-row sm:gap-0 sm:rounded-lg sm:border-2 sm:outline-offset-2 sm:outline-ring sm:has-[input:focus-visible]:outline-3",
          onPhoto ? "sm:border-white sm:bg-white" : "sm:border-primary"
        )}
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("placeholder")}
          aria-label={t("inputLabel")}
          maxLength={MAX_QUERY_LENGTH}
          autoComplete="off"
          enterKeyHint="search"
          className="h-14 min-w-0 rounded-lg border-2 border-primary bg-background px-4 text-base text-foreground text-ellipsis outline-offset-2 outline-ring placeholder:text-muted-foreground focus-visible:outline-3 sm:h-auto sm:flex-1 sm:border-0 sm:px-6 sm:text-[1.1875rem] sm:focus-visible:outline-none"
        />
        <button
          type="submit"
          className={cn(
            "h-14 shrink-0 cursor-pointer rounded-lg px-9 text-lg font-bold text-primary-foreground transition-colors duration-150 sm:h-auto",
            onPhoto
              ? "bg-court hover:bg-primary-hover active:bg-primary sm:focus-visible:-outline-offset-5"
              : "bg-primary hover:bg-primary-hover active:bg-ring sm:rounded-l-none sm:rounded-r-[0.4375rem]"
          )}
        >
          {t("submit")}
        </button>
      </div>
    </form>
  );
}
