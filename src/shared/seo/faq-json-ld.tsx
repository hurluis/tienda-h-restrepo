import { absoluteUrl, routes } from "@/shared/config/routes";

import { JsonLd } from "./json-ld";

export interface FaqEntry {
  readonly question: string;
  readonly answer: string;
}

export function faqJsonLd(entries: readonly FaqEntry[], siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: absoluteUrl(siteUrl, routes.faq()),
    inLanguage: "es-CO",
    mainEntity: entries.map((entry) => ({
      "@type": "Question",
      name: entry.question,
      acceptedAnswer: { "@type": "Answer", text: entry.answer },
    })),
  };
}

export function FaqJsonLd({ entries, siteUrl }: { entries: readonly FaqEntry[]; siteUrl: string }) {
  return <JsonLd data={faqJsonLd(entries, siteUrl)} />;
}
