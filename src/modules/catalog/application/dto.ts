import type { ProductCondition, VideoKind, VariantSelectorDimension } from "../domain";

/**
 * Datos que salen del módulo hacia la presentación y otros módulos.
 * Son objetos planos y serializables: viajan por la caché de Next.js y de servidor a cliente.
 * Convenciones: la disponibilidad siempre es `status`, el financiamiento siempre es `financing`
 * y todo precio es un `PriceDto`. Las fechas van como texto `AAAA-MM-DD`.
 */

export type AvailabilityDto = "available" | "sold_out";

export interface PriceDto {
  readonly amount: number;
  readonly regularAmount: number;
  readonly onSale: boolean;
  readonly savings: number;
  readonly discountPercent: number;
  /** Último día de la oferta vigente, si hay una. */
  readonly offerEndsOn: string | null;
}

export interface FinancingDto {
  readonly accepted: boolean;
  readonly note: string;
}

export interface ImageDto {
  readonly src: string;
  readonly alt: string;
}

/** `source` es el id de YouTube o de Vimeo, o la URL https del archivo, según `kind`. */
export interface VideoDto {
  readonly kind: VideoKind;
  readonly source: string;
  readonly title: string;
}

export interface CategoryDto {
  readonly slug: string;
  readonly name: string;
  /** Foto del círculo del inicio; `null` si la categoría no tiene foto propia ni productos visibles. */
  readonly imageSrc: string | null;
  /** Productos visibles (disponibles y agotados) de la categoría. */
  readonly productCount: number;
}

export interface ProductSummaryDto {
  readonly hasMoreOptions?: boolean;
  readonly id: string;
  readonly slug: string;
  readonly reference: string;
  readonly name: string;
  readonly category: { readonly slug: string; readonly name: string };
  readonly condition: ProductCondition;
  readonly isUniquePiece: boolean;
  readonly status: AvailabilityDto;
  readonly image: ImageDto;
  readonly price: PriceDto;
  readonly financing: FinancingDto;
}

/** Producto con la cantidad máxima que se puede pedir de él (carrito). */
export interface PurchasableProductDto extends ProductSummaryDto {
  readonly maxOrderQuantity: number;
}

export interface ProductDetailDto extends ProductSummaryDto {
  readonly description: string;
  readonly highlights: readonly string[];
  readonly specifications: readonly { readonly label: string; readonly value: string }[];
  readonly images: readonly ImageDto[];
  /** En orden; la galería los muestra después de las fotos. */
  readonly videos: readonly VideoDto[];
  readonly conditionNotes: string;
  readonly maxOrderQuantity: number;
  readonly variantSelector: readonly VariantSelectorDimension[];
  /** Datos públicos del grupo para los buscadores; no altera los destinos del selector. */
  readonly variantGroup: SeoVariantGroupDto | null;
  readonly related: readonly ProductSummaryDto[];
}

/** Una ficha pública completa para sitemap y exportación del catálogo, sin agrupar variantes. */
export interface SeoProductDto extends ProductSummaryDto {
  readonly description: string;
  readonly specifications: readonly { readonly label: string; readonly value: string }[];
  readonly images: readonly ImageDto[];
  /** Fechas reales de creación y última modificación persistida. */
  readonly createdOn: string;
  readonly updatedOn?: string;
  readonly variant: {
    readonly groupId: string;
    readonly options: Readonly<Record<string, string>>;
    readonly position: number;
  } | null;
}

export interface SeoVariantGroupDto {
  readonly id: string;
  readonly name: string;
  readonly dimensions: readonly string[];
  readonly products: readonly SeoProductDto[];
}

export interface CatalogSeoSnapshotDto {
  /** Fecha de Colombia usada para calcular los precios de esta lectura. */
  readonly asOf: string;
  readonly categories: readonly CategoryDto[];
  readonly products: readonly SeoProductDto[];
}

export interface FeaturedProductDto extends ProductSummaryDto {
  readonly description: string;
  readonly highlights: readonly string[];
  readonly maxOrderQuantity: number;
}

/** Contenido de la página de inicio (sección 2.1). */
export interface StorefrontDto {
  readonly featured: FeaturedProductDto | null;
  readonly deals: readonly ProductSummaryDto[];
  readonly highestPriced: readonly ProductSummaryDto[];
  readonly categories: readonly CategoryDto[];
}

export interface CatalogFacetsDto {
  readonly categories: readonly CategoryDto[];
  readonly conditions: readonly { readonly condition: ProductCondition; readonly count: number }[];
  readonly onSale: number;
  readonly financing: number;
}

export interface CatalogPageDto {
  readonly items: readonly ProductSummaryDto[];
  readonly total: number;
  /** Conteos sobre todo el catálogo visible, para mostrar junto a cada filtro. */
  readonly facets: CatalogFacetsDto;
}

/** Lo que el módulo de pedidos necesita saber de un producto, con el precio vigente calculado aquí. */
export interface OrderableProductDto {
  readonly id: string;
  readonly reference: string;
  readonly name: string;
  readonly condition: ProductCondition;
  readonly status: AvailabilityDto;
  readonly maxOrderQuantity: number;
  readonly price: PriceDto;
  readonly financing: FinancingDto;
}
