import { useTranslations } from "next-intl";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { pageTitle } from "@/lib/metadata";

export const generateMetadata = pageTitle("about");

const h2 = "text-[1.75rem] leading-tight font-bold tracking-[-0.015em]";

export default function AboutPage() {
  const t = useTranslations("about");

  return (
    <>
      <Navbar />
      <main id="main" className="mx-auto max-w-[67.5rem] px-4 py-12 sm:px-6 lg:px-10 lg:py-20">
        <h1 className="text-4xl font-bold tracking-[-0.02em] sm:text-[2.875rem] sm:leading-tight">{t("title")}</h1>
        <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-muted-foreground sm:text-xl">{t("lede")}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild size="lg"><Link href="/search">{t("ask")}</Link></Button>
          <Button asChild size="lg" variant="outline"><Link href="/documents">{t("browse")}</Link></Button>
        </div>

        <section className="mt-16 lg:mt-24">
          <h2 className={h2}>{t("stepsTitle")}</h2>
          <ol className="mt-6 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {([1, 2, 3, 4] as const).map((n) => (
              <li key={n} className="border-t-2 border-primary pt-4">
                <h3 className="text-xl font-bold">
                  <span className="mr-2 tabular-nums">{n}.</span>
                  {t(`step${n}Title`)}
                </h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{t(`step${n}Text`)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-16 grid gap-x-16 gap-y-5 rounded-xl bg-secondary px-5 py-8 sm:px-10 sm:py-10 lg:mt-24 lg:grid-cols-[19rem_1fr]">
          <h2 className={h2}>{t("limitsTitle")}</h2>
          <ul className="max-w-[65ch] list-disc space-y-2.5 pl-5 text-[1.0625rem] leading-relaxed">
            {([1, 2, 3, 4] as const).map((n) => (
              <li key={n}>{t(`limit${n}`)}</li>
            ))}
          </ul>
        </section>

        <div className="mt-16 grid gap-x-16 gap-y-12 lg:mt-24 lg:grid-cols-[3fr_2fr]">
          <section>
            <h2 className={h2}>{t("privacyTitle")}</h2>
            <p className="mt-3 max-w-[62ch] leading-relaxed text-muted-foreground">{t("privacyText")}</p>
            <Link href="/privacy" className="mt-2 inline-block py-2 font-semibold underline">{t("privacyLink")}</Link>
          </section>
          <section>
            <h2 className={h2}>{t("staffTitle")}</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{t("staffText")}</p>
            <Link href="/admin" className="mt-2 inline-block py-2 font-semibold underline">{t("staffLink")}</Link>
          </section>
        </div>
      </main>
    </>
  );
}
