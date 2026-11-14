import { absoluteUrl, routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";

import { JsonLd } from "./json-ld";
import { businessId } from "./store-json-ld";

export function websiteJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl(siteUrl, `${routes.home()}#sitio`),
    name: STORE.name,
    url: absoluteUrl(siteUrl, routes.home()),
    inLanguage: "es-CO",
    publisher: { "@id": businessId(siteUrl) },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absoluteUrl(siteUrl, routes.catalog())}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function WebsiteJsonLd({ siteUrl }: { siteUrl: string }) {
  return <JsonLd data={websiteJsonLd(siteUrl)} />;
}
