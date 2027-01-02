"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const linkClass = "inline-block py-1 underline-offset-4 hover:underline";

export function Footer() {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");
  const site = useTranslations("site");
  // The chat fills the screen, and carries its own AI and privacy note.
  if (usePathname() === "/search") return null;

  return (
    <footer className="bg-primary text-[0.9375rem] text-primary-foreground [&_:focus-visible]:outline-white">
      <div className="mx-auto max-w-[90rem] px-4 py-10 sm:px-6 lg:px-10 xl:px-18 lg:py-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:gap-x-10 lg:grid-cols-[2fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <h2 className="text-lg font-bold">{site("school")}</h2>
            <p className="mt-1 text-[#c9d7f0]">{t("address")}</p>
            <ul className="mt-3 flex flex-wrap gap-x-6">
              <li><a href="tel:+82539802100" className={linkClass}>053-980-2100</a></li>
              <li><a href="mailto:info@dis.sc.kr" className={linkClass}>info@dis.sc.kr</a></li>
            </ul>
          </div>
          <div>
            <h2 className="font-bold">{t("pages")}</h2>
            <ul className="mt-2">
              <li><Link href="/search" className={linkClass}>{nav("ask")}</Link></li>
              <li><Link href="/documents" className={linkClass}>{nav("documents")}</Link></li>
              <li><Link href="/about" className={linkClass}>{nav("about")}</Link></li>
              <li><Link href="/auth/login" className={linkClass}>{nav("signIn")}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="font-bold">{t("legal")}</h2>
            <ul className="mt-2">
              <li><Link href="/privacy" className={linkClass}>{t("privacy")}</Link></li>
              <li><Link href="/privacy#rights-request" className={linkClass}>{t("rights")}</Link></li>
              <li><Link href="/terms" className={linkClass}>{t("terms")}</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-x-10 gap-y-2 border-t border-white/25 pt-5 text-sm text-[#c9d7f0] lg:flex-row lg:justify-between">
          <p>{t("ai")}</p>
          <p>
            {t("support")}{" "}
            <a href="mailto:2029jalee@dis.sc.kr" className="text-white underline">2029jalee@dis.sc.kr</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
