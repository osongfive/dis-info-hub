import { useLocale, useTranslations } from "next-intl";

/** Tells Korean readers that a page has no Korean version yet. */
export function EnglishOnlyNote() {
  const t = useTranslations("legal");
  if (useLocale() === "en") return null;
  return <p className="mb-8 rounded-xl bg-accent px-5 py-3.5 font-semibold">{t("englishOnly")}</p>;
}
