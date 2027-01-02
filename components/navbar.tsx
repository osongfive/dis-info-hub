"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { LanguageSwitch } from "@/components/language-switch";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/search", label: "ask" },
  { href: "/documents", label: "documents" },
  { href: "/about", label: "about" },
] as const;

export function Navbar() {
  const t = useTranslations("nav");
  const site = useTranslations("site");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (_event === 'SIGNED_IN') {
        // Force a refresh when signing in to ensure all components see the session
        router.refresh();
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = `/${locale}`;
  };

  const linkClass = (href: string) =>
    cn(
      "font-semibold whitespace-nowrap underline-offset-8 hover:underline",
      pathname === href && "underline decoration-2"
    );

  return (
    <header className={cn(
        "sticky top-0 z-40 shrink-0 border-b border-border bg-background",
        // The chat needs every line of a short screen
        pathname === "/search" && "short:relative"
      )}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2.5 focus:font-semibold focus:text-primary-foreground"
      >
        {t("skip")}
      </a>
      <nav
        aria-label={t("label")}
        className="mx-auto flex h-(--nav-height) max-w-[90rem] items-center gap-3 px-4 sm:px-6 md:gap-6 lg:px-10 xl:px-18 xl:gap-9"
      >
        <Link href="/" className="mr-auto flex min-w-0 items-center gap-2.5 text-[0.9375rem] font-bold tracking-[-0.01em] min-[23.4375rem]:text-[1.0625rem] md:text-[1.3125rem]">
          <Image src="/crest.png" alt="" width={40} height={40} className="size-9 md:size-10" priority />
          <span className="leading-tight">{site("name")}</span>
        </Link>

        {/* Signed-in staff have five links, which need more room */}
        <div className={cn("hidden items-center gap-6 xl:gap-9", user ? "lg:flex" : "md:flex")}>
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={linkClass(href)}
            >
              {t(label)}
            </Link>
          ))}
          {user && (
            <>
              {/* A full page load gives the dashboard a clean session state */}
              <a href={`/${locale}/admin`} className={linkClass("/admin")}>
                {t("dashboard")}
              </a>
              <button type="button" onClick={handleSignOut} className="cursor-pointer font-semibold whitespace-nowrap underline-offset-8 hover:underline">
                {t("signOut")}
              </button>
            </>
          )}
        </div>

        <LanguageSwitch />

        <button
          ref={menuButtonRef}
          type="button"
          className={cn(
            "-mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-lg transition-colors duration-150 hover:bg-secondary active:bg-accent",
            user ? "lg:hidden" : "md:hidden"
          )}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
        >
          {menuOpen ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
        </button>
      </nav>

      {menuOpen && (
        <div
          id="mobile-menu"
          className={cn(
            "absolute inset-x-0 top-full max-h-[calc(100dvh-var(--nav-height))] overflow-y-auto border-y border-border bg-background px-4 pb-3 shadow-panel sm:px-6",
            user ? "lg:hidden" : "md:hidden"
          )}
        >
          <ul className="divide-y divide-border text-lg font-semibold">
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  className={cn("flex min-h-14 items-center active:bg-secondary", linkClass(href))}
                  onClick={() => setMenuOpen(false)}
                >
                  {t(label)}
                </Link>
              </li>
            ))}
            {user ? (
              <>
                <li>
                  <a href={`/${locale}/admin`} className="flex min-h-14 items-center active:bg-secondary">
                    {t("dashboard")}
                  </a>
                </li>
                <li>
                  <button type="button" onClick={handleSignOut} className="flex min-h-14 w-full items-center text-left active:bg-secondary">
                    {t("signOut")}
                  </button>
                </li>
              </>
            ) : (
              <li>
                <Link
                  href="/auth/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-14 items-center text-muted-foreground active:bg-secondary"
                >
                  {t("signIn")}
                </Link>
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  );
}
