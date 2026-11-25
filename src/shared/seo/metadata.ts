import type { Metadata } from "next";

import { absoluteUrl, routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";

export type SeoSearchParams = Readonly<Record<string, string | string[] | undefined>>;

/** Toda variante de la consulta conserva enlaces, pero solo la URL limpia se indexa. */
export const hasSearchParameters = (params: SeoSearchParams): boolean =>
  Object.keys(params).length > 0;

/** Conserva palabras completas; los datos del panel nunca se convierten en HTML. */
export function truncateWords(value: string, limit: number): string {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= limit) return text;
  const words = text.split(" ");
  const result: string[] = [];
  for (const word of words) {
    if ([...result, word].join(" ").length > limit - 1) break;
    result.push(word);
  }
  return result.length > 0 ? `${result.join(" ").replace(/[.,;:!?]+$/, "")}…` : "";
}

/** Prefiere una frase terminada antes que puntos suspensivos; no parte palabras. */
export function truncateSentences(value: string, limit: number): string {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= limit) return text;
  const endings = [...text.matchAll(/[.!?](?=\s|$)/g)]
    .map((match) => match.index + 1)
    .filter((end) => end <= limit);
  const end = endings.at(-1);
  return end === undefined ? truncateWords(text, limit) : text.slice(0, end);
}

export const SOCIAL_IMAGE_ALT = `${STORE.name}: impresión y papelería en ${STORE.city}`;

export function pageMetadata({
  siteUrl,
  path,
  title,
  description,
  image,
  imageAlt = `${STORE.name} en ${STORE.city}`,
  index = true,
}: {
  siteUrl: string;
  path: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  index?: boolean;
}): Metadata {
  const url = absoluteUrl(siteUrl, path);
  // Las imágenes por convención las resuelve Next: su ruta puede incluir un identificador generado.
  const generalImage = image === routes.socialImage();
  const images =
    image === undefined
      ? undefined
      : [
          {
            url: new URL(image, siteUrl).toString(),
            alt: generalImage ? SOCIAL_IMAGE_ALT : imageAlt,
            // La imagen general es un PNG fijo de 1200×630 (src/app/opengraph-image.tsx).
            ...(generalImage && { width: 1200, height: 630, type: "image/png" }),
          },
        ];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: { index, follow: true },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      locale: "es_CO",
      siteName: STORE.name,
      ...(images !== undefined && { images }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(images !== undefined && { images }),
    },
  };
}

const STATIC_PAGES = {
  home: {
    path: routes.home,
    title: `Impresoras y papelería en ${STORE.city} | ${STORE.name}`,
    description: `Impresoras, guillotinas, laminadoras, tóner y papelería en ${STORE.city}. Consulta precios con IVA y disponibilidad; compra por WhatsApp o en la tienda.`,
  },
  catalog: {
    path: routes.catalog,
    title: `Catálogo en ${STORE.city} | ${STORE.name}`,
    description: `Consulta impresoras, guillotinas, laminadoras y papelería en ${STORE.city}. Filtra por condición, oferta o financiamiento y haz tu pedido por WhatsApp.`,
  },
  contact: {
    path: routes.contact,
    title: `Contacto en ${STORE.city} | ${STORE.name}`,
    description: `Visita ${STORE.name} en ${STORE.address}. ${STORE.hours}. Escríbenos por WhatsApp o solicita una cotización por correo.`,
  },
  terms: {
    path: routes.terms,
    title: `Términos de compra | ${STORE.name} en ${STORE.city}`,
    description: `Conoce las condiciones de compra de ${STORE.name} en ${STORE.city}: precios con IVA, pedidos por WhatsApp, garantía y atención al consumidor.`,
  },
  privacy: {
    path: routes.privacy,
    title: `Privacidad | ${STORE.name} en ${STORE.city}`,
    description: `Consulta cómo ${STORE.name} en ${STORE.city} trata tus datos personales, para qué los recoge y cómo ejercer tus derechos o comunicarte con la tienda.`,
  },
  faq: {
    path: routes.faq,
    title: `Preguntas frecuentes | ${STORE.name}, ${STORE.city}`,
    description: `Resuelve tus dudas sobre compras en ${STORE.name}, ${STORE.city}: pedidos por WhatsApp, condiciones de equipos, IVA, pagos, garantía y cotizaciones.`,
  },
} as const;

export function staticPageMetadata(
  page: keyof typeof STATIC_PAGES,
  siteUrl: string,
  index = true,
): Metadata {
  const entry = STATIC_PAGES[page];
  return pageMetadata({
    siteUrl,
    path: entry.path(),
    title: entry.title,
    description: entry.description,
    ...(page !== "catalog" && { image: routes.socialImage() }),
    index,
  });
}
