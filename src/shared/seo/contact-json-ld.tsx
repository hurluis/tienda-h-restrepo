import { absoluteUrl, routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";

import { JsonLd } from "./json-ld";
import { businessId } from "./store-json-ld";

export function contactJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Contacto de ${STORE.name}`,
    url: absoluteUrl(siteUrl, routes.contact()),
    inLanguage: "es-CO",
    mainEntity: { "@id": businessId(siteUrl) },
  };
}

export function ContactJsonLd({ siteUrl }: { siteUrl: string }) {
  return <JsonLd data={contactJsonLd(siteUrl)} />;
}
