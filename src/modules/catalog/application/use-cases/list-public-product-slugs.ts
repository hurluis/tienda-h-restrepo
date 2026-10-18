import { isPubliclyVisible } from "../../domain";

import type { CatalogDependencies } from "./dependencies";

/** Slugs de las fichas públicas: alimentan el sitemap y el prerender (requisito N1). */
export function makeListPublicProductSlugs({ products }: Pick<CatalogDependencies, "products">) {
  return async function listPublicProductSlugs(): Promise<readonly string[]> {
    return (await products.findAll()).filter(isPubliclyVisible).map((product) => product.slug);
  };
}
