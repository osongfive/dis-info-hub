"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function PrivacyBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check sessionStorage to show once per session
    // (storage access throws when the browser blocks site data)
    let hasSeenNotice: string | null = null;
    try {
      hasSeenNotice = sessionStorage.getItem("dis-privacy-notice-seen");
    } catch {}
    if (!hasSeenNotice) {
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    try {
      sessionStorage.setItem("dis-privacy-notice-seen", "true");
    } catch {}
    setIsVisible(false);
  };

  if (!isVisible) return null;

  // Sits under the navbar so it never covers the question box at the bottom
  return (
    <div className="fixed inset-x-0 top-16 z-20 border-b border-border bg-background px-4 py-3 shadow-md animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <div className="space-y-1 text-[13px] leading-snug">
          <p lang="en" className="text-foreground">
            We collect your questions and IP address to answer you and improve this service. Data may be processed in the United States. Questions are kept for up to 12 months.
          </p>
          <p lang="ko" className="text-muted-foreground">
            답변 제공과 서비스 개선을 위해 질문과 IP 주소를 수집합니다. 데이터는 미국에서 처리될 수 있으며, 질문은 최대 12개월간 보관됩니다.
          </p>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4">
          <Link href="/privacy" target="_blank" className="text-xs text-primary underline underline-offset-2">
            Privacy Policy / 개인정보 처리방침
          </Link>
          <Button size="sm" onClick={handleDismiss}>
            Got it / 확인
          </Button>
        </div>
      </div>
    </div>
  );
}
