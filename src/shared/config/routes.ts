/** Ancla de la guía "Compra por condición" en el inicio. */
export const CONDITIONS_ANCHOR = "condiciones";

/** Rutas públicas de la tienda. Un solo lugar para construir enlaces y URLs absolutas. */
export const routes = {
  home: () => "/" as const,
  conditionsGuide: () => `/#${CONDITIONS_ANCHOR}` as const,
  catalog: () => "/catalogo" as const,
  category: (slug: string) => `/catalogo/${slug}` as const,
  product: (slug: string) => `/producto/${slug}` as const,
  cart: () => "/carrito" as const,
  contact: () => "/contacto" as const,
  terms: () => "/terminos" as const,
  privacy: () => "/privacidad" as const,
  faq: () => "/preguntas-frecuentes" as const,
  refurbishedEquipment: () => "/equipos-reacondicionados" as const,
  startStationeryShop: () => "/montar-una-papeleria" as const,
  socialImage: () => "/opengraph-image" as const,
  sitemap: () => "/sitemap.xml" as const,
  llms: () => "/llms.txt" as const,
  llmsFull: () => "/llms-full.txt" as const,
  indexNowKey: () => "/indexnow-key.txt" as const,
  /** Foto subida desde el panel; la sirve la tienda con caché inmutable (ADR-0020). */
  photo: (id: string) => `/fotos/${id}` as const,
};

export const absoluteUrl = (siteUrl: string, path: string): string => `${siteUrl}${path}`;
