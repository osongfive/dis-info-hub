import { useTranslations } from "next-intl";
import { Navbar } from "@/components/navbar";
import { SearchBar } from "@/components/search-bar";
import { Link } from "@/i18n/navigation";

export default function NotFoundPage() {
  const t = useTranslations("notFound");

  return (
    <>
      <Navbar />
      <main id="main" className="mx-auto max-w-[62.5rem] px-4 py-16 sm:px-6 lg:py-28">
        <h1 className="text-4xl font-bold tracking-[-0.02em] sm:text-[2.875rem] sm:leading-tight">{t("title")}</h1>
        <p className="mt-3 max-w-[60ch] text-lg text-muted-foreground">{t("text")}</p>
        <SearchBar className="mt-8" />
        <ul className="mt-6 flex flex-wrap gap-x-8 font-semibold">
          <li><Link href="/" className="inline-block py-2.5 underline">{t("home")}</Link></li>
          <li><Link href="/documents" className="inline-block py-2.5 underline">{t("documents")}</Link></li>
        </ul>
      </main>
    </>
  );
}
