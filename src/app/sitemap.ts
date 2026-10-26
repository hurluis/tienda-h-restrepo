import type { MetadataRoute } from "next";

import { listCategories, listPublicProductSlugs } from "@/server/catalog-queries";
import { siteAbsoluteUrl } from "@/server/site";
import { routes } from "@/shared/config/routes";

/**
 * Inicio, catálogo, contacto, páginas legales, una URL por categoría con productos (N2) y una por producto
 * (N1). Una categoría vacía no se manda a Google: vuelve cuando recibe su primer producto (ADR-0021).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, slugs] = await Promise.all([listCategories(), listPublicProductSlugs()]);
  return [
    { url: siteAbsoluteUrl(routes.home()), changeFrequency: "daily", priority: 1 },
    { url: siteAbsoluteUrl(routes.catalog()), changeFrequency: "daily", priority: 0.9 },
    { url: siteAbsoluteUrl(routes.contact()), changeFrequency: "monthly", priority: 0.6 },
    { url: siteAbsoluteUrl(routes.terms()), changeFrequency: "yearly", priority: 0.3 },
    { url: siteAbsoluteUrl(routes.privacy()), changeFrequency: "yearly", priority: 0.3 },
    ...categories
      .filter((category) => category.productCount > 0)
      .map((category) => ({
        url: siteAbsoluteUrl(routes.category(category.slug)),
        changeFrequency: "daily" as const,
        priority: 0.85,
      })),
    ...slugs.map((slug) => ({
      url: siteAbsoluteUrl(routes.product(slug)),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
