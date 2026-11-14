import { cacheLife, cacheTag } from "next/cache";

import type { CatalogQuery } from "@/modules/catalog";

import { CATALOG_CACHE_TAG, catalogCacheLifetime } from "./cache-lifetime";
import { container } from "./container";

/*
 * Lecturas del catálogo para la capa web, en caché de Next.js ("use cache").
 * La caché es un detalle del framework: vive aquí y no en los casos de uso.
 * Cada función fija su vida en caché (nunca pasa de la medianoche de Colombia) y la etiqueta
 * `catalog` para invalidarla cuando el panel guarde cambios.
 */

export async function getStorefront() {
  "use cache";
  cacheLife(catalogCacheLifetime(new Date()));
  cacheTag(CATALOG_CACHE_TAG);
  return container().catalog.getStorefront();
}

export async function listCatalog(query: CatalogQuery) {
  "use cache";
  cacheLife(catalogCacheLifetime(new Date()));
  cacheTag(CATALOG_CACHE_TAG);
  return container().catalog.listCatalog(query);
}

export async function getProductDetail(slug: string) {
  "use cache";
  cacheLife(catalogCacheLifetime(new Date()));
  cacheTag(CATALOG_CACHE_TAG);
  return container().catalog.getProductDetail(slug);
}

export async function listCategories() {
  "use cache";
  cacheLife(catalogCacheLifetime(new Date()));
  cacheTag(CATALOG_CACHE_TAG);
  return container().catalog.listCategories();
}

export async function listPublicProductSlugs() {
  "use cache";
  cacheLife(catalogCacheLifetime(new Date()));
  cacheTag(CATALOG_CACHE_TAG);
  return container().catalog.listPublicProductSlugs();
}

export async function getCatalogSeoSnapshot() {
  "use cache";
  cacheLife(catalogCacheLifetime(new Date()));
  cacheTag(CATALOG_CACHE_TAG);
  return container().catalog.getCatalogSeoSnapshot();
}
