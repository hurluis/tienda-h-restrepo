import type { ProductCondition, ProductStatus, ProductVariant } from "../domain";

import type { FinancingDto, ImageDto, VideoDto } from "./dto";

/*
 * Datos del panel de administración. Como los públicos (`dto.ts`), son planos y serializables: viajan
 * del servidor a los componentes del panel. Fechas como texto `AAAA-MM-DD`; precios en pesos enteros.
 * A diferencia de los públicos, incluyen los productos ocultos y el estado `hidden`.
 */

export interface AdminCategoryDto {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
}

export interface AdminPromotionDto {
  /** Precio final de la oferta. */
  readonly price: number;
  readonly startsOn: string | null;
  readonly endsOn: string;
  /** `scheduled`: empieza después de hoy; `active`: se cobra hoy; `ended`: ya terminó. */
  readonly status: "scheduled" | "active" | "ended";
  readonly discountPercent: number;
}

export interface AdminFeaturedDto {
  readonly since: string;
  readonly until: string | null;
  /** Ya pasó su fecha de fin. */
  readonly ended: boolean;
  /** Hoy aparece en el inicio (vigente y el producto se puede pedir, sección 2.4). */
  readonly onHome: boolean;
}

/** Fila de la lista del panel (A7). */
export interface AdminProductSummaryDto {
  readonly id: string;
  readonly reference: string;
  readonly slug: string;
  readonly name: string;
  /** `name` vacío si la categoría ya no existe. */
  readonly category: { readonly id: string; readonly name: string };
  readonly condition: ProductCondition;
  readonly status: ProductStatus;
  /** Foto principal. */
  readonly image: ImageDto;
  /** Precio normal. */
  readonly price: number;
  /** Lo que se cobra hoy: el de la oferta si está vigente. */
  readonly currentPrice: number;
  readonly promotion: AdminPromotionDto | null;
  readonly featured: AdminFeaturedDto | null;
  readonly financing: FinancingDto;
}

/** Producto completo para el editor del panel (A1, A3, A4, A6, A9 a A12). */
export interface AdminProductDto extends AdminProductSummaryDto {
  readonly conditionNotes: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly specifications: readonly { readonly label: string; readonly value: string }[];
  /** En orden: la primera es la principal. */
  readonly images: readonly ImageDto[];
  /** En orden; `url` es el enlace para mostrar y volver a pegar en el editor. */
  readonly videos: readonly (VideoDto & { readonly url: string })[];
  readonly variant: ProductVariant | null;
  readonly createdOn: string;
}

export interface AdminProductListDto {
  readonly items: readonly AdminProductSummaryDto[];
  /** Conteos sobre todo el catálogo, sin filtros. */
  readonly counts: Readonly<Record<ProductStatus, number>>;
  /** Productos con una oferta que se cobra hoy. */
  readonly onSaleCount: number;
  readonly categories: readonly AdminCategoryDto[];
  /** Hoy en Colombia: la vista previa de ofertas y los mínimos de las fechas lo necesitan. */
  readonly today: string;
}

/** Lo que necesitan los formularios del panel: categorías en orden y el día de hoy en Colombia. */
export interface AdminCatalogContextDto {
  readonly categories: readonly AdminCategoryDto[];
  readonly today: string;
}

export interface PromotionPreviewDto {
  readonly price: number;
  readonly regularPrice: number;
  readonly savings: number;
  readonly discountPercent: number;
}

/** Producto que un cambio a varios a la vez (A13) dejó como estaba, y por qué. */
export interface BulkSkipDto {
  readonly id: string;
  /** `null` si el producto no existe. */
  readonly reference: string | null;
  readonly name: string | null;
  readonly reason: BulkSkipReasonDto;
}

export type BulkSkipReasonDto =
  | { readonly code: "admin_product.not_found" }
  | { readonly code: "promotion.none" }
  | { readonly code: "promotion.not_a_discount" }
  | { readonly code: "promotion.discount_too_large"; readonly maxPercent: number }
  | { readonly code: "promotion.invalid_price" }
  | { readonly code: "product.invalid" };

export interface BulkResultDto {
  /** Productos que cambiaron, guardados en una sola escritura. */
  readonly changed: number;
  readonly skipped: readonly BulkSkipDto[];
}
