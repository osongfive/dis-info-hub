import type { Metadata } from "next";

// The pages themselves run in the browser, so their tab title is set here.
export const metadata: Metadata = { title: "Admin dashboard" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
