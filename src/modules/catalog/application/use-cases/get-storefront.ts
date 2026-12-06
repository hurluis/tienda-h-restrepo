import { businessDateOf } from "@/shared/kernel";

import {
  collapseVariantGroups,
  isAvailable,
  isFeaturedOn,
  isPubliclyVisible,
  maxOrderQuantity,
  type Product,
  quotePrice,
} from "../../domain";
import { compareForCatalog } from "../catalog-query";
import type { StorefrontDto } from "../dto";
import { countByCategory, indexCategories, toSummaryDto } from "../mappers";

import type { CatalogDependencies } from "./dependencies";

const HIGHEST_PRICED_LIMIT = 20;

/** Desempate estable: el inicio no depende del orden en que el repositorio entregue los productos. */
const byReference = (a: Product, b: Product): number => a.reference.localeCompare(b.reference);
export const DEALS_LIMIT = 8;

export function makeGetStorefront({ products, categories, clock }: CatalogDependencies) {
  return async function getStorefront(): Promise<StorefrontDto> {
    const today = businessDateOf(clock.now());
    const [allProducts, allCategories] = await Promise.all([
      products.findAll(),
      categories.findAll(),
    ]);
    const index = indexCategories(allCategories);
    const visible = allProducts.filter(isPubliclyVisible);
    const available = visible.filter(isAvailable);

    // Un solo destacado a la vez (recomendación de la sección 2.4): el último que se destacó.
    const [featured] = available
      .flatMap((product) =>
        product.featured !== null && isFeaturedOn(product, today)
          ? [{ product, since: product.featured.since }]
          : [],
      )
      .sort((a, b) => b.since.localeCompare(a.since) || byReference(a.product, b.product))
      .map(({ product }) => product);

    return {
      featured:
        featured === undefined
          ? null
          : {
              ...toSummaryDto(featured, index, today),
              description: featured.description,
              highlights: featured.highlights,
              maxOrderQuantity: maxOrderQuantity(featured),
            },
      deals: available
        .map((product) => ({ product, quote: quotePrice(product, today) }))
        .filter(({ quote }) => quote.onSale)
        .sort(
          (a, b) =>
            b.quote.discountPercent - a.quote.discountPercent || byReference(a.product, b.product),
        )
        .slice(0, DEALS_LIMIT)
        .map(({ product }) => toSummaryDto(product, index, today)),
      // Sin repetidos: una tarjeta por grupo de variantes (como el catálogo) y sin el destacado de arriba.
      highestPriced: collapseVariantGroups(
        available.filter(
          (product) =>
            featured === undefined ||
            (product.id !== featured.id &&
              (featured.variant === null || product.variant?.groupId !== featured.variant.groupId)),
        ),
      )
        .sort(compareForCatalog("price_desc", index, today))
        .slice(0, HIGHEST_PRICED_LIMIT)
        .map((product) => toSummaryDto(product, index, today)),
      categories: countByCategory(allCategories, visible),
    };
  };
}
