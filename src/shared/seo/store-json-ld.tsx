import { absoluteUrl, routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";

import { JsonLd } from "./json-ld";

export const businessId = (siteUrl: string) => absoluteUrl(siteUrl, `${routes.home()}#negocio`);

export function storeJsonLd(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": businessId(siteUrl),
    name: STORE.name,
    description: STORE.tagline,
    url: absoluteUrl(siteUrl, routes.home()),
    logo: absoluteUrl(siteUrl, STORE.logoSrc),
    image: absoluteUrl(siteUrl, STORE.logoSrc),
    telephone: `+57 ${STORE.phoneDisplay}`,
    email: STORE.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: STORE.address,
      addressLocality: STORE.city,
      addressRegion: STORE.region,
      addressCountry: STORE.countryCode,
    },
    areaServed: { "@type": "City", name: STORE.city },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: STORE.openingHours.days.map((day) => `https://schema.org/${day}`),
      opens: STORE.openingHours.opens,
      closes: STORE.openingHours.closes,
    },
    sameAs: [STORE.instagramUrl],
    paymentAccepted: STORE.paymentNotice,
  };
}

export function StoreJsonLd({ siteUrl }: { siteUrl: string }) {
  return <JsonLd data={storeJsonLd(siteUrl)} />;
}
