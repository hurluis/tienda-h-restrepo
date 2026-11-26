import type { MetadataRoute } from "next";

import type { CatalogSeoSnapshotDto } from "@/modules/catalog";
import {
  CONDITION_DESCRIPTIONS,
  CONDITION_LABELS,
  PRODUCT_CONDITIONS,
} from "@/modules/catalog/presentation";
import { absoluteUrl, routes } from "@/shared/config/routes";
import { CATEGORY_COPY } from "@/shared/config/category-copy";
import { STORE } from "@/shared/config/store";
import { formatCop } from "@/shared/kernel";

/** Markdown sin etiquetas ni sintaxis aportada por textos editables del catálogo. */
export function markdownText(value: string): string {
  return value
    .replace(/\s+/g, " ")
    .trim()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/[\\`*_{}\[\]()#!|]/g, "\\$&");
}

export function buildSitemap(
  snapshot: CatalogSeoSnapshotDto,
  siteUrl: string,
): MetadataRoute.Sitemap {
  const url = (path: string) => absoluteUrl(siteUrl, path);
  return [
    { url: url(routes.home()), changeFrequency: "daily", priority: 1 },
    { url: url(routes.catalog()), changeFrequency: "daily", priority: 0.9 },
    { url: url(routes.contact()), changeFrequency: "monthly", priority: 0.6 },
    { url: url(routes.faq()), changeFrequency: "monthly", priority: 0.6 },
    { url: url(routes.startStationeryShop()), changeFrequency: "weekly", priority: 0.7 },
    ...(snapshot.products.some((product) => product.condition !== "new")
      ? [
          {
            url: url(routes.refurbishedEquipment()),
            changeFrequency: "daily" as const,
            priority: 0.85,
          },
        ]
      : []),
    {
      url: url(routes.terms()),
      lastModified: STORE.legal.termsEffectiveOn,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: url(routes.privacy()),
      lastModified: STORE.legal.privacyEffectiveOn,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...snapshot.categories.flatMap((category) => {
      const dates = snapshot.products
        .filter((product) => product.category.slug === category.slug)
        .map((product) => product.updatedOn ?? product.createdOn)
        .sort();
      const lastModified = dates.at(-1);
      return lastModified === undefined
        ? []
        : [
            {
              url: url(routes.category(category.slug)),
              lastModified,
              changeFrequency: "daily" as const,
              priority: 0.85,
            },
          ];
    }),
    ...snapshot.products.map((product) => ({
      url: url(routes.product(product.slug)),
      lastModified: product.updatedOn ?? product.createdOn,
      images: product.images.map((image) => new URL(image.src, siteUrl).toString()),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}

/** Escapa también las comillas para conservar cualquier URL como texto XML. */
export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildSitemapXml(snapshot: CatalogSeoSnapshotDto, siteUrl: string): string {
  const entries = buildSitemap(snapshot, siteUrl);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...entries.map((entry) =>
      [
        "  <url>",
        `    <loc>${escapeXml(entry.url)}</loc>`,
        ...(entry.lastModified === undefined
          ? []
          : [
              `    <lastmod>${escapeXml(typeof entry.lastModified === "string" ? entry.lastModified : entry.lastModified.toISOString())}</lastmod>`,
            ]),
        ...(entry.changeFrequency === undefined
          ? []
          : [`    <changefreq>${entry.changeFrequency}</changefreq>`]),
        ...(entry.priority === undefined ? [] : [`    <priority>${entry.priority}</priority>`]),
        ...(entry.images ?? []).map(
          (url) => `    <image:image><image:loc>${escapeXml(url)}</image:loc></image:image>`,
        ),
        "  </url>",
      ].join("\n"),
    ),
    "</urlset>",
  ].join("\n");
}

export const SEARCH_CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "Google-Extended",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Applebot",
  "Applebot-Extended",
  "CCBot",
] as const;

export function buildRobots(siteUrl: string): MetadataRoute.Robots {
  // Las Server Actions van por POST sobre la página: no dejan URL que bloquear. En robots.txt «$»
  // solo ancla el final de la URL, así que un patrón con «$ACTION_» no significaría lo que parece.
  // El carrito debe poder rastrearse para que se lea su noindex. Nunca se revela la ruta del panel.
  const rule = { allow: "/" };
  return {
    rules: [
      { userAgent: "*", ...rule },
      { userAgent: [...SEARCH_CRAWLERS], ...rule },
    ],
    sitemap: absoluteUrl(siteUrl, routes.sitemap()),
  };
}

export function buildLlms(snapshot: CatalogSeoSnapshotDto, siteUrl: string): string {
  const link = (name: string, path: string) =>
    `[${markdownText(name)}](${absoluteUrl(siteUrl, path)})`;
  return [
    `# ${STORE.name}`,
    "",
    // La primera frase es la que un asistente cita: qué es, qué vende y dónde, en palabras de búsqueda.
    `> Tienda de impresoras, fotocopiadoras, guillotinas, laminadoras, tóner y papelería en ${STORE.city}, Colombia (${STORE.address}). Vende equipos nuevos, reacondicionados e importados de segunda; pedidos por WhatsApp o en la tienda física.`,
    "",
    `${STORE.tagline}.`,
    "",
    `Dirección: ${STORE.address}. Teléfono: +57 ${STORE.phoneDisplay}. Correo: ${STORE.email}. Horario: ${STORE.hours}.`,
    "",
    `Vendemos ${snapshot.categories.map((category) => markdownText(category.name)).join(", ")}. La disponibilidad se consulta en cada ficha.`,
    "",
    "Para comprar, elige un producto o arma el carrito y envía el mensaje por WhatsApp. Por el chat confirmamos disponibilidad, pago y entrega. También puedes visitar la tienda física o solicitar una cotización por correo desde Contacto. La web no cobra en línea.",
    "",
    `${STORE.paymentNotice} Los precios están en pesos colombianos e incluyen IVA. El financiamiento solo aplica a los productos que lo indican; sus condiciones se acuerdan por WhatsApp. Garantía legal (Ley 1480 de 2011): los productos nuevos tienen la de fábrica; los usados, la que indica la ficha o se informa al confirmar el pedido.`,
    "",
    "Condiciones de los productos:",
    "",
    ...PRODUCT_CONDITIONS.map(
      (condition) => `- ${CONDITION_LABELS[condition]}: ${CONDITION_DESCRIPTIONS[condition]}`,
    ),
    "",
    "## Categorías",
    "",
    ...snapshot.categories.map(
      (category) =>
        `- ${link(category.name, routes.category(category.slug))}: ${category.productCount > 0 ? markdownText(CATEGORY_COPY[category.slug] ?? "Ver fichas, precios y disponibilidad.") : "Sin productos publicados; consulta por WhatsApp."}`,
    ),
    "",
    "## Páginas clave",
    "",
    `- ${link("Catálogo", routes.catalog())}: búsqueda y filtros de productos.`,
    `- ${link("Equipos reacondicionados e importados de segunda", routes.refurbishedEquipment())}: condiciones, precios publicados y fichas.`,
    `- ${link("Equipos para montar una papelería", routes.startStationeryShop())}: equipos e insumos por categoría, con precios desde el catálogo.`,
    `- ${link("Catálogo completo en Markdown", routes.llmsFull())}: precios con fecha y enlaces a todas las fichas públicas.`,
    `- ${link("Contacto y cotizaciones", routes.contact())}: ubicación y canales de compra.`,
    `- ${link("Preguntas frecuentes", routes.faq())}: cómo comprar y condiciones.`,
    `- ${link("Términos y condiciones", routes.terms())}: condiciones de compra.`,
    `- ${link("Política de privacidad", routes.privacy())}: tratamiento de datos personales.`,
    `- [Instagram](${STORE.instagramUrl}): perfil de la tienda.`,
    "",
  ].join("\n");
}

export function buildLlmsFull(snapshot: CatalogSeoSnapshotDto, siteUrl: string): string {
  return [
    `# Catálogo de ${STORE.name}`,
    "",
    `> Productos públicos en ${STORE.city}. Precios en COP con IVA incluido, consultados el ${snapshot.asOf} (hora de Colombia). La disponibilidad y el precio se confirman al hacer el pedido por WhatsApp.`,
    "",
    ...snapshot.categories.flatMap((category) => {
      const products = snapshot.products.filter(
        (product) => product.category.slug === category.slug,
      );
      if (products.length === 0) return [];
      return [
        `## ${markdownText(category.name)}`,
        "",
        ...products.flatMap((product) => [
          `### ${markdownText(product.name)}`,
          "",
          `- Referencia: ${markdownText(product.reference)}`,
          `- Condición: ${CONDITION_LABELS[product.condition]}`,
          `- Precio con IVA: ${formatCop(product.price.amount)} COP. Fecha: ${snapshot.asOf}.`,
          ...(product.price.offerEndsOn === null
            ? []
            : [`- Oferta vigente hasta: ${product.price.offerEndsOn}.`]),
          `- Disponibilidad: ${product.status === "available" ? "Disponible" : "Agotado"}.`,
          ...product.specifications.map(
            (spec) => `- ${markdownText(spec.label)}: ${markdownText(spec.value)}`,
          ),
          `- Ficha: [${markdownText(product.name)}](${absoluteUrl(siteUrl, routes.product(product.slug))})`,
          "",
          markdownText(product.description),
          "",
        ]),
      ];
    }),
  ].join("\n");
}
