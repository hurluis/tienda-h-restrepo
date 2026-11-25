import { absoluteUrl, routes } from "@/shared/config/routes";
import { MAPS_URL, STORE } from "@/shared/config/store";

import { JsonLd } from "./json-ld";

export const businessId = (siteUrl: string) => absoluteUrl(siteUrl, `${routes.home()}#negocio`);

interface CatalogCategory {
  readonly slug: string;
  readonly name: string;
}

export function storeJsonLd(siteUrl: string, categories: readonly CatalogCategory[] = []) {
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
      streetAddress: STORE.streetAddress,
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
    hasMap: MAPS_URL,
    sameAs: [STORE.instagramUrl],
    currenciesAccepted: "COP",
    paymentAccepted: STORE.paymentNotice,
    // Qué vende la tienda, con la página de cada categoría: lo que un buscador o un asistente necesita
    // para relacionar «guillotinas en Medellín» con este negocio.
    ...(categories.length > 0 && {
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: `Catálogo de ${STORE.name}`,
        url: absoluteUrl(siteUrl, routes.catalog()),
        itemListElement: categories.map((category) => ({
          "@type": "OfferCatalog",
          name: category.name,
          url: absoluteUrl(siteUrl, routes.category(category.slug)),
        })),
      },
    }),
  };
}

export function StoreJsonLd({
  siteUrl,
  categories,
}: {
  siteUrl: string;
  categories: readonly CatalogCategory[];
}) {
  return <JsonLd data={storeJsonLd(siteUrl, categories)} />;
}
