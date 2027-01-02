import { useTranslations } from "next-intl";
import { ExternalLink } from "lucide-react";
import { documentName } from "@/lib/documents";

interface SourceCardProps {
  title: string;
  preview: string;
  category: string;
  fileUrl?: string;
}

/** One document an answer used. Rendered as an item in a ruled list. */
export function SourceCard({ title, preview, category, fileUrl }: SourceCardProps) {
  const t = useTranslations("chat");
  const categories = useTranslations("categories");

  return (
    <li className="arrive border-t-2 border-border py-4">
      <h3 className="font-bold wrap-anywhere">{documentName(title)}</h3>
      <p className="text-sm text-muted-foreground">
        {categories.has(category) ? categories(category) : category}
      </p>
      <p className="mt-2 line-clamp-4 text-[0.9375rem] leading-relaxed text-muted-foreground wrap-anywhere">{preview}</p>
      {fileUrl ? (
        <a
          href={fileUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold underline"
        >
          {t("openDocument")}
          <ExternalLink className="size-4" aria-hidden />
        </a>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">{t("noFile")}</p>
      )}
    </li>
  );
}
