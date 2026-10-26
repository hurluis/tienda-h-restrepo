import { type CalendarDate, normalizeForSearch } from "@/shared/kernel";

import {
  type Category,
  isAvailable,
  type Product,
  type ProductCondition,
  quotePrice,
} from "../domain";

import type { CategoryIndex } from "./mappers";

export const CATALOG_SORTS = ["relevance", "price_asc", "price_desc", "newest"] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];

/** Filtros del catálogo (requisitos C4, C13 y C20) más búsqueda y orden. Todos combinables. */
export interface CatalogQuery {
  readonly categories: readonly string[];
  readonly conditions: readonly ProductCondition[];
  readonly onSale: boolean;
  readonly financing: boolean;
  readonly text: string;
  readonly sort: CatalogSort;
}

export const EMPTY_CATALOG_QUERY: CatalogQuery = {
  categories: [],
  conditions: [],
  onSale: false,
  financing: false,
  text: "",
  sort: "relevance",
};

/** Palabras con las que la gente busca cada condición. */
const CONDITION_SEARCH_TERMS: Record<ProductCondition, string> = {
  new: "nuevo nueva",
  // Sin "como nuevo": "nuevo" traería los reacondicionados al buscar productos nuevos (C12).
  like_new: "reacondicionada reacondicionado restaurada restaurado",
  // "de" y "mano": que "Importada de segunda" y "segunda mano" también encuentren estos equipos.
  used: "importada importado de segunda mano usada usado",
};

function searchableText(product: Product, category: Category | undefined): string {
  return normalizeForSearch(
    [
      product.name,
      product.reference,
      category?.name ?? "",
      CONDITION_SEARCH_TERMS[product.condition],
    ].join(" "),
  );
}

export function matchesQuery(
  product: Product,
  query: CatalogQuery,
  categories: CategoryIndex,
  today: CalendarDate,
): boolean {
  const category = categories.get(product.categoryId);
  const words = normalizeForSearch(query.text)
    .split(/[\s,;]+/)
    .filter(Boolean);
  const text = words.length > 0 ? searchableText(product, category) : "";
  return (
    (query.categories.length === 0 ||
      (category !== undefined && query.categories.includes(category.slug))) &&
    (query.conditions.length === 0 || query.conditions.includes(product.condition)) &&
    (!query.onSale || quotePrice(product, today).onSale) &&
    (!query.financing || product.financing.accepted) &&
    words.every((word) => text.includes(word))
  );
}

/** Comparador del catálogo. Los agotados siempre van al final. */
export function compareForCatalog(
  sort: CatalogSort,
  categories: CategoryIndex,
  today: CalendarDate,
) {
  const position = (product: Product) =>
    categories.get(product.categoryId)?.position ?? Number.MAX_SAFE_INTEGER;
  const bySort = (a: Product, b: Product): number => {
    const priceA = quotePrice(a, today);
    const priceB = quotePrice(b, today);
    switch (sort) {
      case "price_asc":
        return priceA.amount - priceB.amount;
      case "price_desc":
        return priceB.amount - priceA.amount;
      case "newest":
        return b.createdOn.localeCompare(a.createdOn);
      case "relevance":
        return (
          Number(priceB.onSale) - Number(priceA.onSale) ||
          position(a) - position(b) ||
          priceA.amount - priceB.amount
        );
    }
  };
  // Los agotados siempre van al final; los empates se resuelven por referencia para que el orden
  // no dependa del orden en que el repositorio devuelva los productos.
  return (a: Product, b: Product): number =>
    Number(!isAvailable(a)) - Number(!isAvailable(b)) ||
    bySort(a, b) ||
    a.reference.localeCompare(b.reference);
}
