import { notFound } from "next/navigation";
import { pageTitle } from "@/lib/metadata";

export const generateMetadata = pageTitle("notFound");

// Unknown addresses get the site's own "not found" page instead of a blank one.
export default function UnknownPage() {
  notFound();
}
