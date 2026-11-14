import { businessDateOf } from "@/shared/kernel";

import { isPubliclyVisible } from "../../domain";
import type { CatalogSeoSnapshotDto } from "../dto";
import { countByCategory, indexCategories, toSeoProductDto } from "../mappers";

import type { CatalogDependencies } from "./dependencies";

/** Cada variante conserva su URL; los canales de descubrimiento nunca reciben productos ocultos. */
export function makeGetCatalogSeoSnapshot({ products, categories, clock }: CatalogDependencies) {
  return async function getCatalogSeoSnapshot(): Promise<CatalogSeoSnapshotDto> {
    const [allProducts, allCategories] = await Promise.all([
      products.findAll(),
      categories.findAll(),
    ]);
    const visible = allProducts.filter(isPubliclyVisible);
    const today = businessDateOf(clock.now());
    const index = indexCategories(allCategories);
    return {
      asOf: today,
      categories: countByCategory(allCategories, visible),
      products: visible.map((product) => toSeoProductDto(product, index, today)),
    };
  };
}
