import type {
  DiscountInput,
  FeatureError,
  PhotoError,
  ProductCondition,
  ProductError,
  ProductStatus,
  PromotionError,
} from "../domain";

import type { CatalogWriteError } from "./ports";

/*
 * Entradas y errores de los casos de uso del panel. Las entradas llegan como datos planos (texto,
 * números): los casos de uso las validan con el dominio. Las fechas van como `AAAA-MM-DD`.
 */

export interface ImageInput {
  readonly src: string;
  readonly alt: string;
}

/** Un video como lo escribe el dueño: el enlace pegado y el título (vacío: se arma con el nombre del producto). */
export interface VideoInput {
  readonly url: string;
  readonly title: string;
}

/** Datos que se editan juntos (A1). Una referencia vacía no se acepta al editar. */
export interface AdminProductDetailsInput {
  readonly name: string;
  readonly categoryId: string;
  readonly reference: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly specifications: readonly { readonly label: string; readonly value: string }[];
  readonly images: readonly ImageInput[];
  readonly modelKey: string | null;
}

/** Producto nuevo (A2): solo nombre, precio, categoría y una foto son obligatorios. */
export interface NewAdminProductInput {
  readonly name: string;
  readonly price: number;
  readonly categoryId: string;
  readonly images: readonly ImageInput[];
  /** Por defecto `new`. */
  readonly condition?: ProductCondition;
  readonly conditionNotes?: string;
  /** Vacía o ausente: se genera con el prefijo de la categoría (`MUL-001`). */
  readonly reference?: string;
  readonly description?: string;
  readonly highlights?: readonly string[];
  readonly specifications?: readonly { readonly label: string; readonly value: string }[];
  readonly modelKey?: string | null;
}

export interface PromotionPeriodInput {
  /** Vacía o `null`: empieza hoy. */
  readonly startsOn: string | null;
  readonly endsOn: string;
}

/** Un cambio del panel sobre un producto. */
export type AdminProductChange =
  | {
      readonly kind: "price";
      readonly price: number;
      /** Quita la oferta en el mismo guardado (cuando el precio nuevo la deja inválida). */
      readonly removePromotion?: boolean;
    }
  | { readonly kind: "status"; readonly status: ProductStatus }
  | {
      readonly kind: "condition";
      readonly condition: ProductCondition;
      readonly conditionNotes: string;
    }
  | { readonly kind: "feature"; readonly until: string | null }
  | { readonly kind: "unfeature" }
  | {
      readonly kind: "promotion";
      readonly discount: DiscountInput;
      readonly period: PromotionPeriodInput;
    }
  | { readonly kind: "remove_promotion" }
  | { readonly kind: "financing"; readonly accepted: boolean; readonly note: string }
  | { readonly kind: "details"; readonly details: AdminProductDetailsInput }
  | { readonly kind: "videos"; readonly videos: readonly VideoInput[] };

export type AdminProductChangeKind = AdminProductChange["kind"];

/** Varios productos a la vez (A13): una categoría completa (sin los ocultos) o una selección. */
export type BulkTarget =
  { readonly categoryId: string } | { readonly productIds: readonly string[] };

export interface BulkDiscountInput {
  readonly target: BulkTarget;
  readonly discount: DiscountInput;
  readonly period: PromotionPeriodInput;
}

export interface BulkRemovalInput {
  readonly target: BulkTarget;
}

export type DateField = "startsOn" | "endsOn" | "until";

export type AdminInputError =
  | { readonly code: "admin_product.invalid_date"; readonly field: DateField }
  | { readonly code: "admin_product.category_not_found" };

/** Errores de crear o cambiar un producto desde el panel. La presentación los traduce con un `switch`. */
export type AdminProductError =
  | { readonly code: "admin_product.not_found" }
  | { readonly code: "admin_product.reference_taken"; readonly reference: string }
  | { readonly code: "reference.invalid"; readonly value: string }
  | {
      readonly code: "admin_product.invalid_video";
      /** Posición del video en la lista enviada, desde 0. */
      readonly index: number;
      readonly reason: "invalid_url" | "host_not_allowed";
    }
  | AdminInputError
  | FeatureError
  | PromotionError
  | ProductError
  | CatalogWriteError;

/** Errores de un cambio a varios productos que impiden aplicarlo a cualquiera de ellos. */
export type BulkChangeError =
  | { readonly code: "bulk.no_products" }
  | AdminInputError
  | Exclude<
      PromotionError,
      { readonly code: "promotion.not_a_discount" | "promotion.discount_too_large" }
    >
  | CatalogWriteError;

export type PhotoUploadError = PhotoError | CatalogWriteError;

export type PromotionPreviewError =
  PromotionError | { readonly code: "admin_product.invalid_date"; readonly field: DateField };
