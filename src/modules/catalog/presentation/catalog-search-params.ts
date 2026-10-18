import { z } from "zod";

import { CATALOG_SORTS, type CatalogQuery, EMPTY_CATALOG_QUERY } from "../application";
import { PRODUCT_CONDITIONS } from "../domain";

/**
 * Traducción entre la URL del catálogo y la consulta del caso de uso.
 * La URL es pública y editable: todo valor desconocido se descarta en lugar de fallar.
 *
 * Una sola categoría tiene ruta propia e indexable (`/catalogo/impresoras`, requisito N2); varias
 * categorías a la vez van en la consulta. Ejemplos:
 *   /catalogo/impresoras?condicion=used&oferta=1&orden=price_asc
 *   /catalogo?categoria=impresoras,produccion&q=laser
 */
type SearchParams = Record<string, string | string[] | undefined>;

const list = (value: string | string[] | undefined): string[] =>
  (Array.isArray(value) ? value : value === undefined ? [] : [value]).flatMap((item) =>
    item.split(","),
  );

const flag = (value: string | string[] | undefined): boolean => list(value).includes("1");

const conditionSchema = z.enum(PRODUCT_CONDITIONS);
const sortSchema = z.enum(CATALOG_SORTS);
const SLUG = /^[a-z0-9-]{1,60}$/;

/**
 * Consulta completa de una página del catálogo. En `/catalogo/[categoria]` la categoría viene de la ruta
 * y manda sobre cualquier `?categoria=` de la consulta.
 */
export function parseCatalogLocation(params: SearchParams, categorySlug?: string): CatalogQuery {
  const query = parseCatalogSearchParams(params);
  return categorySlug === undefined ? query : { ...query, categories: [categorySlug] };
}

export function parseCatalogSearchParams(params: SearchParams): CatalogQuery {
  const sort = sortSchema.safeParse(params.orden);
  return {
    categories: list(params.categoria).filter((value) => SLUG.test(value)),
    conditions: list(params.condicion).flatMap((value) => {
      const parsed = conditionSchema.safeParse(value);
      return parsed.success ? [parsed.data] : [];
    }),
    onSale: flag(params.oferta),
    financing: flag(params.financiamiento),
    // El texto libre puede llevar comas ("hp, 85a"): no se parte como las listas.
    text: (Array.isArray(params.q) ? (params.q[0] ?? "") : (params.q ?? "")).trim().slice(0, 80),
    sort: sort.success ? sort.data : EMPTY_CATALOG_QUERY.sort,
  };
}
