"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ExternalLink, Search } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { DOCUMENT_CATEGORIES, documentName } from "@/lib/documents";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

// Mac uploads can have decomposed Korean names, so compare composed text
function normalizeText(value?: string | null) {
  return (value ?? "").normalize("NFC").toLowerCase();
}

export default function DocumentsPage() {
  const t = useTranslations("library");
  const categoryNames = useTranslations("categories");
  const locale = useLocale();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [documents, setDocuments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = useCallback(async () => {
    setIsLoading(true);
    setLoadFailed(false);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("documents")
      .select("*")
      .eq("status", "indexed")
      .order("created_at", { ascending: false });

    if (data && !error) {
      setDocuments(data);
    } else {
      setLoadFailed(true);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const formatDate = (value?: string | null) => {
    const date = new Date(value ?? "");
    return isNaN(date.getTime())
      ? t("dateUnknown")
      : t("added", { date: date.toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" }) });
  };
  const categoryName = (category: string) =>
    categoryNames.has(category) ? categoryNames(category) : category;

  // Only offer categories that have something in them
  const categories = DOCUMENT_CATEGORIES.filter((c) => documents.some((doc) => doc.category === c));

  const filteredDocuments = documents.filter((doc) => {
    const query = normalizeText(searchQuery);
    const matchesSearch =
      normalizeText(doc.title).includes(query) ||
      normalizeText(documentName(doc.title)).includes(query) ||
      normalizeText(doc.description).includes(query);
    const matchesCategory = selectedCategory === "All" || doc.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <Navbar />
      <main id="main" className="mx-auto min-h-[70dvh] max-w-[67.5rem] px-4 py-12 sm:px-6 lg:px-10 lg:py-20">
        <h1 className="text-4xl font-bold tracking-[-0.02em] sm:text-[2.875rem] sm:leading-tight">{t("title")}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{t("text")}</p>

        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("search")}
              aria-label={t("search")}
              enterKeyHint="search"
              className="h-14 w-full rounded-lg border-2 border-primary bg-background pr-4 pl-12 text-[1.0625rem] outline-offset-2 outline-ring placeholder:text-muted-foreground focus-visible:outline-3"
            />
          </div>
          {categories.length > 1 && (
            <div role="group" aria-label={t("filter")} className="flex flex-wrap gap-2">
              {["All", ...categories].map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "h-11 cursor-pointer rounded-lg border px-4 text-[0.9375rem] font-semibold transition-colors duration-150",
                    selectedCategory === category
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border hover:border-input hover:bg-secondary active:bg-accent"
                  )}
                >
                  {category === "All" ? t("all") : categoryName(category)}
                </button>
              ))}
            </div>
          )}
        </div>

        {loadFailed ? (
          <div role="alert" className="mt-10 border-t-2 border-border pt-8">
            <h2 className="text-xl font-bold text-destructive">{t("errorTitle")}</h2>
            <p className="mt-1 mb-5 text-muted-foreground">{t("errorText")}</p>
            <Button
              onClick={() => {
                fetchDocuments();
                searchRef.current?.focus();
              }}
            >
              {t("retry")}
            </Button>
          </div>
        ) : (
          <>
            <p role="status" className="mt-9 mb-3 text-muted-foreground tabular-nums">
              {isLoading ? t("loading") : t("count", { shown: filteredDocuments.length, total: documents.length })}
            </p>

            {isLoading ? (
              <ul aria-hidden>
                {[0, 1].map((i) => (
                  <li key={i} className="searching-line border-t-2 border-border py-6">
                    <div className="h-6 w-3/5 rounded bg-accent" />
                    <div className="mt-3 h-4 w-2/5 rounded bg-secondary" />
                  </li>
                ))}
              </ul>
            ) : filteredDocuments.length > 0 ? (
              <ul className="border-b-2 border-border">
                {filteredDocuments.map((doc) => {
                  const details = (
                    <>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xl leading-snug font-bold wrap-anywhere">{documentName(doc.title)}</span>
                        {doc.description && (
                          <span className="mt-1 block max-w-[65ch] text-muted-foreground wrap-anywhere">{doc.description}</span>
                        )}
                        <span className="mt-1.5 block text-[0.9375rem] text-muted-foreground">
                          {categoryName(doc.category)}, {formatDate(doc.created_at)}
                        </span>
                      </span>
                      {doc.file_url ? (
                        <span className="inline-flex shrink-0 items-center gap-2 font-semibold underline">
                          {t("open")}
                          <ExternalLink className="size-4" aria-hidden />
                        </span>
                      ) : (
                        <span className="shrink-0 text-[0.9375rem] text-muted-foreground">{t("noFile")}</span>
                      )}
                    </>
                  );
                  const row = "flex flex-col gap-x-8 gap-y-3 py-6 sm:flex-row sm:items-center";
                  return (
                    <li key={doc.id} className="border-t-2 border-border">
                      {doc.file_url ? (
                        <a
                          href={doc.file_url}
                          target="_blank"
                          rel="noreferrer"
                          className={cn(row, "transition-colors duration-150 hover:bg-secondary active:bg-accent")}
                        >
                          {details}
                        </a>
                      ) : (
                        <div className={row}>{details}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="border-t-2 border-border pt-8">
                <h2 className="text-xl font-bold">{documents.length === 0 ? t("emptyTitle") : t("noneTitle")}</h2>
                <p className="mt-1 text-muted-foreground">{documents.length === 0 ? t("emptyText") : t("noneText")}</p>
                {documents.length > 0 && (
                  <Button
                    variant="outline"
                    className="mt-5"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("All");
                      searchRef.current?.focus();
                    }}
                  >
                    {t("clear")}
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
