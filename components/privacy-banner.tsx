"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

// Remembers the choice when the browser blocks storage
let dismissed = false;

/**
 * `inline` is for the chat, where the notice takes its own space so it never
 * covers an answer or the question box. Elsewhere it floats at the bottom of
 * the screen, so nothing moves when it appears.
 */
export function PrivacyBanner({ inline = false }: { inline?: boolean }) {
  const t = useTranslations("notice");
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check sessionStorage to show once per session
    // (storage access throws when the browser blocks site data)
    let hasSeenNotice: string | null = null;
    try {
      hasSeenNotice = sessionStorage.getItem("dis-privacy-notice-seen");
    } catch {}
    setIsVisible(!hasSeenNotice && !dismissed);
  }, [pathname]);

  const handleDismiss = () => {
    dismissed = true;
    try {
      sessionStorage.setItem("dis-privacy-notice-seen", "true");
    } catch {}
    setIsVisible(false);
  };

  if (!isVisible || inline !== (pathname === "/search")) return null;

  return (
    <section
      id="privacy-notice"
      aria-label={t("label")}
      data-floating={inline ? undefined : ""}
      className={cn(
        "z-30 border-border bg-background",
        inline ? "shrink-0 border-b" : "fixed inset-x-0 bottom-0 border-t pb-[env(safe-area-inset-bottom)] shadow-panel"
      )}
    >
      <div className="mx-auto flex max-w-[90rem] items-center gap-x-4 px-4 py-3 text-sm leading-snug sm:gap-x-8 sm:px-6 lg:px-10 xl:px-18">
        <p className="flex-1">
          {t("text")}{" "}
          <Link href="/privacy" target="_blank" className="font-semibold underline">
            {t("policy")}
          </Link>
        </p>
        <Button size="sm" onClick={handleDismiss}>
          {t("accept")}
        </Button>
      </div>
    </section>
  );
}
