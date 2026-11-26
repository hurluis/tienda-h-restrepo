import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MAPS_URL, STORE } from "@/shared/config/store";

import { BreadcrumbJsonLd, breadcrumbJsonLd } from "./breadcrumb-json-ld";
import { ContactJsonLd, contactJsonLd } from "./contact-json-ld";
import { FaqJsonLd, faqJsonLd } from "./faq-json-ld";
import { JsonLd, serializeJsonLd } from "./json-ld";
import { StoreJsonLd, storeJsonLd } from "./store-json-ld";
import { WebsiteJsonLd, websiteJsonLd } from "./website-json-ld";

const SITE = "https://tienda.test";

describe("datos estructurados de la tienda", () => {
  it("comparte NAP y horario de STORE sin reseñas, coordenadas ni precios inventados", () => {
    const store = storeJsonLd(SITE);
    expect(store).toMatchObject({
      "@type": "Store",
      "@id": `${SITE}/#negocio`,
      name: STORE.name,
      telephone: `+57 ${STORE.phoneDisplay}`,
      email: STORE.email,
      address: {
        streetAddress: STORE.streetAddress,
        addressLocality: "Medellín",
        addressRegion: "Antioquia",
        addressCountry: "CO",
      },
      paymentAccepted: STORE.paymentNotice,
      sameAs: [STORE.instagramUrl],
      hasMap: MAPS_URL,
    });
    expect(store.logo).toBe(`${SITE}${STORE.logoSrc}`);
    expect(store.openingHoursSpecification.dayOfWeek).toHaveLength(7);
    expect(store.openingHoursSpecification).toMatchObject({ opens: "00:00", closes: "23:59" });
    for (const field of ["geo", "aggregateRating", "review", "priceRange", "hasOfferCatalog"])
      expect(store).not.toHaveProperty(field);
  });

  it("declara el catálogo por categorías con la URL de cada una", () => {
    const store = storeJsonLd(SITE, [{ slug: "guillotinas", name: "Guillotinas" }]);
    expect(store.currenciesAccepted).toBe("COP");
    expect(store.hasOfferCatalog).toEqual({
      "@type": "OfferCatalog",
      name: `Catálogo de ${STORE.name}`,
      url: `${SITE}/catalogo`,
      itemListElement: [
        { "@type": "OfferCatalog", name: "Guillotinas", url: `${SITE}/catalogo/guillotinas` },
      ],
    });
  });

  it("el sitio enlaza al negocio y usa el parámetro q del buscador real", () => {
    const site = websiteJsonLd(SITE);
    expect(site.publisher).toEqual({ "@id": `${SITE}/#negocio` });
    expect(site.potentialAction.target.urlTemplate).toBe(`${SITE}/catalogo?q={search_term_string}`);
    expect(site.potentialAction["query-input"]).toBe("required name=search_term_string");
  });

  it("las migas mantienen nombres y orden visibles y la última puede carecer de enlace", () => {
    expect(
      breadcrumbJsonLd([{ label: "Inicio", href: "/" }, { label: "Catálogo" }], SITE)
        .itemListElement,
    ).toEqual([
      { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Catálogo" },
    ]);
  });

  it("contacto referencia el negocio y FAQ conserva exactamente el texto visible", () => {
    expect(contactJsonLd(SITE)).toMatchObject({
      "@type": "ContactPage",
      url: `${SITE}/contacto`,
      mainEntity: { "@id": `${SITE}/#negocio` },
    });
    expect(faqJsonLd([{ question: "¿Horario?", answer: STORE.hours }], SITE).mainEntity).toEqual([
      {
        "@type": "Question",
        name: "¿Horario?",
        acceptedAnswer: { "@type": "Answer", text: STORE.hours },
      },
    ]);
  });

  it("todos los componentes usan scripts JSON válidos y el serializador neutraliza cierres HTML", () => {
    const attack = { name: "</script><script>alert(1)</script>" };
    expect(serializeJsonLd(attack)).not.toContain("<");
    expect(JSON.parse(serializeJsonLd(attack))).toEqual(attack);
    const { container } = render(
      <>
        <StoreJsonLd siteUrl={SITE} categories={[]} />
        <WebsiteJsonLd siteUrl={SITE} />
        <BreadcrumbJsonLd items={[{ label: "Inicio", href: "/" }]} siteUrl={SITE} />
        <ContactJsonLd siteUrl={SITE} />
        <FaqJsonLd entries={[]} siteUrl={SITE} />
        <JsonLd data={attack} />
      </>,
    );
    const scripts = [...container.querySelectorAll('script[type="application/ld+json"]')];
    expect(scripts).toHaveLength(6);
    expect(scripts.map((script) => JSON.parse(script.textContent!)["@type"])).toEqual([
      "Store",
      "WebSite",
      "BreadcrumbList",
      "ContactPage",
      "FAQPage",
      undefined,
    ]);
    expect(container.querySelectorAll("script")).toHaveLength(6);
  });
});
