import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

/** A page's tab title, from that page's own heading in the visitor's language. */
export function pageTitle(namespace: "about" | "chat" | "library" | "notFound") {
  return async ({ params }: Props): Promise<Metadata> => {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace });
    return { title: t("title") };
  };
}
