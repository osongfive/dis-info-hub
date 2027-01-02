import { pageTitle } from "@/lib/metadata";

// The page itself runs in the browser, so its tab title is set here.
export const generateMetadata = pageTitle("library");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
