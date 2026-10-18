import type { Route } from "next";

import { routes } from "@/shared/config/routes";

import { type CatalogQuery, EMPTY_CATALOG_QUERY } from "../application/catalog-query";
import type { ProductCondition } from "../domain";

/*
 * Enlaces del catálogo. Sin zod a propósito: lo usan también los filtros del navegador y no debe
 * subir la validación al paquete del cliente (la lectura de la URL está en `catalog-search-params`).
 */

/** Construye el enlace del catálogo para una consulta (inverso de `parseCatalogSearchParams`). */
export function catalogHref(query: Partial<CatalogQuery>): Route {
  const full = { ...EMPTY_CATALOG_QUERY, ...query };
  const [onlyCategory] = full.categories.length === 1 ? full.categories : [];
  const params = new URLSearchParams();
  if (full.categories.length > 1) params.set("categoria", full.categories.join(","));
  if (full.conditions.length > 0) params.set("condicion", full.conditions.join(","));
  if (full.onSale) params.set("oferta", "1");
  if (full.financing) params.set("financiamiento", "1");
  if (full.text !== "") params.set("q", full.text);
  if (full.sort !== EMPTY_CATALOG_QUERY.sort) params.set("orden", full.sort);
  const path = onlyCategory === undefined ? routes.catalog() : routes.category(onlyCategory);
  const search = params.toString();
  return (search === "" ? path : `${path}?${search}`) as Route;
}

/** Un filtro que se prende o se apaga. Es serializable: el servidor lo pasa a las casillas. */
export type CatalogFilter =
  | { readonly kind: "category"; readonly slug: string }
  | { readonly kind: "condition"; readonly condition: ProductCondition }
  | { readonly kind: "onSale" }
  | { readonly kind: "financing" };

const toggle = <T>(values: readonly T[], value: T): T[] =>
  values.includes(value) ? values.filter((item) => item !== value) : [...values, value];

export function hasFilter(query: CatalogQuery, filter: CatalogFilter): boolean {
  switch (filter.kind) {
    case "category":
      return query.categories.includes(filter.slug);
    case "condition":
      return query.conditions.includes(filter.condition);
    case "onSale":
      return query.onSale;
    case "financing":
      return query.financing;
  }
}

export function toggleFilter(query: CatalogQuery, filter: CatalogFilter): CatalogQuery {
  switch (filter.kind) {
    case "category":
      return { ...query, categories: toggle(query.categories, filter.slug) };
    case "condition":
      return { ...query, conditions: toggle(query.conditions, filter.condition) };
    case "onSale":
      return { ...query, onSale: !query.onSale };
    case "financing":
      return { ...query, financing: !query.financing };
  }
}

/** Filtros activos sin contar el orden ni la búsqueda: el número del botón "Filtros". */
export const activeFilterCount = (query: CatalogQuery): number =>
  query.categories.length +
  query.conditions.length +
  Number(query.onSale) +
  Number(query.financing);
