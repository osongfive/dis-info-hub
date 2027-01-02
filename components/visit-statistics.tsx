"use client";

import { Analytics } from "@vercel/analytics/next";

/** Visitor statistics without the part of the address that can hold a question (?q=). */
export function VisitStatistics() {
  return <Analytics beforeSend={(event) => ({ ...event, url: event.url.split(/[?#]/)[0] })} />;
}
