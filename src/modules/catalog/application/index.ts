/*
 * Contratos de la capa de aplicación que se publican fuera del módulo: consultas, DTO y casos de uso.
 * Las funciones internas (filtros, comparadores, mapeadores) y los puertos no se exportan.
 */
export {
  CATALOG_SORTS,
  type CatalogQuery,
  type CatalogSort,
  EMPTY_CATALOG_QUERY,
} from "./catalog-query";
export type * from "./dto";
export { makeGetOrderableProducts } from "./use-cases/get-orderable-products";
export { makeGetProductsByIds } from "./use-cases/get-products-by-ids";
export { makeGetProductDetail } from "./use-cases/get-product-detail";
export { makeGetStorefront } from "./use-cases/get-storefront";
export { makeListCatalog } from "./use-cases/list-catalog";
export { makeListCategories } from "./use-cases/list-categories";
export { makeListPublicProductSlugs } from "./use-cases/list-public-product-slugs";
