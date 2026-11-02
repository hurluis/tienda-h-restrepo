/*
 * Lo que comparten varias páginas. La ficha (`./product-detail`, con la galería) y los filtros del catálogo
 * (`./catalog-filters`, `./filter-controls`) se importan por su archivo y no desde aquí: Next.js manda al
 * navegador cada componente de cliente al que llega una página por este índice, aunque no lo use, y la
 * galería con su panel ampliado y los filtros llegaban así a todas las páginas de la tienda (ADR-0022).
 */
export { catalogHref } from "./catalog-href";
export { parseCatalogLocation, parseCatalogSearchParams } from "./catalog-search-params";
export { CategoryCircles } from "./category-circles";
export { CONDITION_DESCRIPTIONS, CONDITION_LABELS, PRODUCT_CONDITIONS } from "../domain";
export { ConditionBadge } from "./condition-badge";
export { ConditionGuide } from "./condition-guide";
export { displayName } from "./display-name";
export { FeaturedProduct } from "./featured-product";
export {
  CatalogEmptyState,
  catalogEmptyVariant,
  type CatalogEmptyVariant,
} from "./catalog-empty-state";
export { PriceTag } from "./price-tag";
export { ProductCard } from "./product-card";
export { ProductGrid } from "./product-grid";
export { ProductJsonLd } from "./product-json-ld";
