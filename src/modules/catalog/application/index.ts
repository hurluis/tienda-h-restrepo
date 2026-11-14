/*
 * Contratos de la capa de aplicación que se publican fuera del módulo: consultas, DTO y casos de uso.
 * Las funciones internas (filtros, comparadores, mapeadores) y los puertos no se exportan; del panel se
 * publican además el filtro de la lista y la vista previa de ofertas, que también corren en el navegador.
 */
export type * from "./admin-dto";
export type * from "./admin-input";
export {
  type AdminProductQuery,
  filterAdminProducts,
  matchesAdminQuery,
} from "./admin-product-query";
export {
  CATALOG_SORTS,
  type CatalogQuery,
  type CatalogSort,
  EMPTY_CATALOG_QUERY,
} from "./catalog-query";
export type * from "./dto";
export type {
  CatalogWriteError,
  VideoUploadSigner,
  VideoUploadSignerError,
  VideoUploadTicket,
} from "./ports";
export { makeApplyBulkDiscount } from "./use-cases/apply-bulk-discount";
export { makeChangeAdminProduct } from "./use-cases/change-admin-product";
export { makeCreateAdminProduct } from "./use-cases/create-admin-product";
export type {
  CatalogAdminDependencies,
  CatalogDependencies,
  PhotoDependencies,
  VideoUploadDependencies,
} from "./use-cases/dependencies";
export { makeGetAdminCatalogContext, makeGetAdminProduct } from "./use-cases/get-admin-product";
export { makeGetOrderableProducts } from "./use-cases/get-orderable-products";
export { makeGetProductsByIds } from "./use-cases/get-products-by-ids";
export { makeGetProductDetail } from "./use-cases/get-product-detail";
export { makeGetCatalogSeoSnapshot } from "./use-cases/get-catalog-seo-snapshot";
export { makeGetStorefront } from "./use-cases/get-storefront";
export { makeListAdminProducts } from "./use-cases/list-admin-products";
export { makeListCatalog } from "./use-cases/list-catalog";
export { makeListCategories } from "./use-cases/list-categories";
export { makeListPublicProductSlugs } from "./use-cases/list-public-product-slugs";
export { makePreviewPromotion, previewPromotion } from "./use-cases/preview-promotion";
export { makeFindProductPhoto, makeUploadProductPhoto } from "./use-cases/product-photos";
export { makeRemoveBulkPromotion } from "./use-cases/remove-bulk-promotion";
export {
  makeRequestVideoUpload,
  type RequestVideoUploadError,
  type VideoUploadUnavailableError,
} from "./use-cases/request-video-upload";
export type * from "./variant-input";
export { makeListVariantGroups } from "./use-cases/list-variant-groups";
export { makeSaveVariantGroup } from "./use-cases/save-variant-group";
export { makeDeleteVariantGroup } from "./use-cases/delete-variant-group";
export { makeAssignProductVariant } from "./use-cases/assign-product-variant";
export { makeDuplicateProductVariant } from "./use-cases/duplicate-product-variant";
export type { VariantDependencies } from "./use-cases/variant-dependencies";
