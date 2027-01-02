"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Plays the CSS animations inside it once, when it is well on screen. Without
 * scripts, and for people who prefer less motion, everything is simply there.
 *
 * `decoration`: nothing readable inside waits to play, so it can be hidden from
 * the first paint. Other content is only hidden while it is still off screen.
 */
export function PlayOnce({
  decoration = false,
  className,
  children,
}: {
  decoration?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"armed" | "go" | undefined>(decoration ? "armed" : undefined);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Already on screen: hiding it now would make it blink
    if (!decoration && element.getBoundingClientRect().top < window.innerHeight) return;
    setState("armed");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState("go");
        observer.disconnect();
      },
      // The tall top margin also counts a section that was jumped straight past
      { rootMargin: "100000px 0px -30% 0px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [decoration]);

  return (
    <div ref={ref} data-play={state} onFocus={() => setState((s) => s && "go")} className={className}>
      {children}
    </div>
  );
}
