"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function LanguageSwitch({ className }: { className?: string }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const other = useLocale() === "ko" ? "en" : "ko";

  return (
    <Link
      href={pathname}
      locale={other}
      lang={other}
      hrefLang={other}
      className={cn(
        "inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-lg border border-border px-3.5 text-[0.9375rem] font-semibold transition-colors duration-150 hover:border-input hover:bg-secondary active:bg-accent",
        className
      )}
    >
      {t("switchLanguage")}
    </Link>
  );
}
