import { businessDateOf, type CalendarDate } from "@/shared/kernel";

import {
  type Category,
  collapseVariantGroups,
  isPubliclyVisible,
  type Product,
  PRODUCT_CONDITIONS,
  quotePrice,
} from "../../domain";
import { type CatalogQuery, compareForCatalog, matchesQuery } from "../catalog-query";
import type { CatalogFacetsDto, CatalogPageDto } from "../dto";
import { countByCategory, indexCategories, toSummaryDto } from "../mappers";

import type { CatalogDependencies } from "./dependencies";

function buildFacets(
  categories: readonly Category[],
  products: readonly Product[],
  today: CalendarDate,
): CatalogFacetsDto {
  return {
    categories: countByCategory(categories, products).map((category) => ({
      ...category,
      productCount: collapseVariantGroups(
        products.filter(
          (product) =>
            categories.find((item) => item.id === product.categoryId)?.slug === category.slug,
        ),
      ).length,
    })),
    conditions: PRODUCT_CONDITIONS.map((condition) => ({
      condition,
      count: collapseVariantGroups(products.filter((product) => product.condition === condition))
        .length,
    })),
    onSale: collapseVariantGroups(products.filter((product) => quotePrice(product, today).onSale))
      .length,
    financing: collapseVariantGroups(products.filter((product) => product.financing.accepted))
      .length,
  };
}

/**
 * Catálogo público filtrado y ordenado.
 *
 * ponytail: filtra en memoria; con ~40 productos (y hasta unos miles) es lo más simple y rápido.
 * Si el catálogo crece mucho, mover el filtro al repositorio (consulta SQL) sin cambiar este contrato.
 */
export function makeListCatalog({ products, categories, clock }: CatalogDependencies) {
  return async function listCatalog(query: CatalogQuery): Promise<CatalogPageDto> {
    const today = businessDateOf(clock.now());
    const [allProducts, allCategories] = await Promise.all([
      products.findAll(),
      categories.findAll(),
    ]);
    const index = indexCategories(allCategories);
    const visible = allProducts.filter(isPubliclyVisible);
    const items = collapseVariantGroups(
      visible.filter((product) => matchesQuery(product, query, index, today)),
    )
      .sort(compareForCatalog(query.sort, index, today))
      .map((product) => ({
        ...toSummaryDto(product, index, today),
        ...(product.variant !== null &&
        visible.filter((item) => item.variant?.groupId === product.variant!.groupId).length > 1
          ? { hasMoreOptions: true }
          : {}),
      }));
    return { items, total: items.length, facets: buildFacets(allCategories, visible, today) };
  };
}
