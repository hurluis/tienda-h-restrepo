import { type CalendarDate, type Cop, err, ok, type Result } from "@/shared/kernel";

import type { ProductVariant } from "./product-variant";

import type { CategoryId, ProductId, ProductReference, Slug } from "./identifiers";
import { isUniquePieceCondition, type ProductCondition } from "./product-condition";
import {
  isValidVideoSource,
  PRODUCT_MAX_VIDEOS,
  type ProductVideo,
  VIDEO_TITLE_MAX_LENGTH,
} from "./product-video";
import { type Promotion, type PromotionInvariantError, validatePromotion } from "./promotion";

/**
 * Estado de publicación (requisitos A3 y A4).
 * - `available`: se ve y se puede pedir.
 * - `sold_out`: se ve como agotado y no se puede pedir.
 * - `hidden`: no aparece en la tienda.
 */
export const PRODUCT_STATUSES = ["available", "sold_out", "hidden"] as const;

export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export interface ProductImage {
  readonly src: string;
  readonly alt: string;
}

export interface Specification {
  readonly label: string;
  readonly value: string;
}

/** Informativo: las condiciones se acuerdan por WhatsApp (requisito C19). */
export interface Financing {
  readonly accepted: boolean;
  readonly note: string;
}

/**
 * Destacado a pantalla grande en el inicio (requisitos C16 y A9).
 * `since` es el día en que se destacó (decide cuál se muestra si hay varios); `until: null` no vence.
 */
export interface Featured {
  readonly since: CalendarDate;
  readonly until: CalendarDate | null;
}

export interface Product {
  readonly id: ProductId;
  readonly reference: ProductReference;
  readonly slug: Slug;
  readonly name: string;
  readonly categoryId: CategoryId;
  /** Precio normal en pesos, IVA incluido. */
  readonly price: Cop;
  readonly condition: ProductCondition;
  /** Estado del equipo reacondicionado o importado de segunda: contador, piezas cambiadas, detalles. */
  readonly conditionNotes: string;
  readonly status: ProductStatus;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly specifications: readonly Specification[];
  /** La primera imagen es la principal. Siempre hay al menos una (requisito A2). */
  readonly images: readonly ProductImage[];
  /** En orden; la galería los muestra después de las fotos; la primera foto sigue siendo la principal. */
  readonly videos: readonly ProductVideo[];
  readonly variant: ProductVariant | null;
  readonly promotion: Promotion | null;
  readonly featured: Featured | null;
  readonly financing: Financing;
  readonly createdOn: CalendarDate;
  /** Última modificación persistida, en fecha de Colombia; ausente en datos sin historial. */
  readonly updatedOn?: CalendarDate;
}

export type ProductField =
  | "name"
  | "price"
  | "images"
  | "videos"
  | "promotion"
  | "featured"
  | "specifications"
  | "highlights"
  | "variant";

export type ProductIssueCode =
  | "product.name_length"
  | "product.price_required"
  | "product.image_required"
  | "product.image_src_empty"
  | "product.too_many_videos"
  | "product.video_invalid"
  | "product.specification_incomplete"
  | "product.highlight_empty"
  | "product.variant_invalid"
  | "product.featured_invalid_period"
  | PromotionInvariantError["code"];

export interface ProductIssue {
  readonly field: ProductField;
  readonly code: ProductIssueCode;
}

export type ProductError = {
  readonly code: "product.invalid";
  readonly issues: readonly ProductIssue[];
};

export const PRODUCT_NAME_MIN_LENGTH = 3;
export const PRODUCT_NAME_MAX_LENGTH = 120;
/** Tope de unidades por línea de pedido para productos nuevos. */
export const MAX_UNITS_PER_LINE = 99;

/** Valida las invariantes del producto. Todas las fuentes (panel, base de datos, semillas) pasan por aquí. */
export function createProduct(props: Product): Result<Product, ProductError> {
  const issues: ProductIssue[] = [];
  const name = props.name.trim();

  if (name.length < PRODUCT_NAME_MIN_LENGTH || name.length > PRODUCT_NAME_MAX_LENGTH) {
    issues.push({ field: "name", code: "product.name_length" });
  }
  if (props.price <= 0) issues.push({ field: "price", code: "product.price_required" });
  if (props.images.length === 0) issues.push({ field: "images", code: "product.image_required" });
  if (props.images.some((image) => image.src.trim() === "")) {
    issues.push({ field: "images", code: "product.image_src_empty" });
  }
  if (props.videos.length > PRODUCT_MAX_VIDEOS) {
    issues.push({ field: "videos", code: "product.too_many_videos" });
  }
  if (
    props.videos.some(
      (video) =>
        !isValidVideoSource(video.kind, video.source) ||
        video.title.trim() === "" ||
        video.title.length > VIDEO_TITLE_MAX_LENGTH,
    )
  ) {
    issues.push({ field: "videos", code: "product.video_invalid" });
  }
  if (props.promotion !== null && props.price > 0) {
    const promotion = validatePromotion(props.price, props.promotion);
    if (!promotion.ok) issues.push({ field: "promotion", code: promotion.error.code });
  }
  if (
    props.featured !== null &&
    props.featured.until !== null &&
    props.featured.since > props.featured.until
  ) {
    issues.push({ field: "featured", code: "product.featured_invalid_period" });
  }
  if (props.specifications.some((spec) => spec.label.trim() === "" || spec.value.trim() === "")) {
    issues.push({ field: "specifications", code: "product.specification_incomplete" });
  }
  if (props.highlights.some((highlight) => highlight.trim() === "")) {
    issues.push({ field: "highlights", code: "product.highlight_empty" });
  }

  if (
    props.variant !== null &&
    (props.variant.groupId.trim() === "" ||
      !Number.isSafeInteger(props.variant.position) ||
      props.variant.position < 0 ||
      Object.keys(props.variant.options).length < 1 ||
      Object.keys(props.variant.options).length > 3 ||
      Object.entries(props.variant.options).some(
        ([name, value]) =>
          name.trim() === "" || name.length > 40 || value.trim() === "" || value.trim().length > 40,
      ))
  ) {
    issues.push({ field: "variant", code: "product.variant_invalid" });
  }
  return issues.length > 0 ? err({ code: "product.invalid", issues }) : ok({ ...props, name });
}

export const isPubliclyVisible = (product: Product): boolean => product.status !== "hidden";

export const isAvailable = (product: Product): boolean => product.status === "available";

export const isUniquePiece = (product: Product): boolean =>
  isUniquePieceCondition(product.condition);

export const maxOrderQuantity = (product: Product): number =>
  isUniquePiece(product) ? 1 : MAX_UNITS_PER_LINE;

/**
 * El destacado se muestra desde `since` y desaparece solo si vence o si el producto se agota u oculta
 * (sección 2.4).
 */
export const isFeaturedOn = (product: Product, today: CalendarDate): boolean =>
  product.featured !== null &&
  isAvailable(product) &&
  product.featured.since <= today &&
  (product.featured.until === null || today <= product.featured.until);
