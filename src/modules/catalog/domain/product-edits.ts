import { type CalendarDate, type Cop, cop, err, parseCop, type Result } from "@/shared/kernel";

import type { CategoryId, ProductId, ProductReference, Slug } from "./identifiers";
import {
  createProduct,
  isAvailable,
  type Product,
  type ProductError,
  type ProductImage,
  type ProductStatus,
  type Specification,
} from "./product";
import type { ProductCondition } from "./product-condition";
import type { ProductVideo } from "./product-video";
import {
  createPromotion,
  type DiscountInput,
  type PromotionError,
  type PromotionPeriod,
} from "./promotion";

/*
 * Cambios que hace el panel sobre un producto (requisitos A1 a A12). Cada uno devuelve un producto
 * nuevo que vuelve a pasar por `createProduct`: ningún cambio deja un producto que el catálogo no acepte.
 */

export type FeatureError = { readonly code: "featured.not_available" };

/** Datos que se editan juntos en la ficha del panel (nombre, fotos, especificaciones…). */
export interface ProductDetails {
  readonly name: string;
  readonly categoryId: CategoryId;
  readonly reference: ProductReference;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly specifications: readonly Specification[];
  /** En orden: la primera es la principal. */
  readonly images: readonly ProductImage[];
  readonly modelKey: string | null;
}

/** Lo que pide el panel para crear un producto (A2); el resto toma los valores de un producto nuevo. */
export interface NewProductProps extends ProductDetails {
  readonly id: ProductId;
  readonly slug: Slug;
  readonly price: number;
  readonly condition: ProductCondition;
  readonly conditionNotes: string;
  readonly createdOn: CalendarDate;
}

/** Un precio que no es un entero de pesos se reporta como precio faltante, junto con los demás problemas. */
function priceOrZero(price: number): Cop {
  const parsed = parseCop(price);
  return parsed.ok ? parsed.value : cop(0);
}

/** El estado del equipo solo se muestra en los reacondicionados y los importados de segunda (C14). */
const notesFor = (condition: ProductCondition, notes: string): string =>
  condition === "new" ? "" : notes.trim();

/** Las fotos sin texto alternativo toman el nombre del producto: la principal, y las demás con su número. */
function describedImages(images: readonly ProductImage[], name: string): ProductImage[] {
  const label = name.trim();
  return images.map((image, index) => ({
    src: image.src.trim(),
    alt:
      image.alt.trim() !== ""
        ? image.alt.trim()
        : index === 0
          ? label
          : `${label}, foto ${index + 1}`,
  }));
}

/** Los videos sin título toman el nombre del producto y su número, también el primero. */
const describedVideos = (videos: readonly ProductVideo[], name: string): ProductVideo[] =>
  videos.map((video, index) => ({
    kind: video.kind,
    source: video.source.trim(),
    title: video.title.trim() !== "" ? video.title.trim() : `${name.trim()}, video ${index + 1}`,
  }));

function normalizedDetails(details: ProductDetails): ProductDetails {
  const modelKey = details.modelKey?.trim() ?? "";
  return {
    name: details.name,
    categoryId: details.categoryId,
    reference: details.reference,
    description: details.description.trim(),
    highlights: details.highlights.map((highlight) => highlight.trim()),
    specifications: details.specifications.map((spec) => ({
      label: spec.label.trim(),
      value: spec.value.trim(),
    })),
    images: describedImages(details.images, details.name),
    modelKey: modelKey === "" ? null : modelKey,
  };
}

/** Producto recién creado (A2): disponible, sin videos, sin oferta, sin destacar y sin financiamiento. */
export function newProduct(props: NewProductProps): Result<Product, ProductError> {
  return createProduct({
    ...normalizedDetails(props),
    id: props.id,
    slug: props.slug,
    price: priceOrZero(props.price),
    condition: props.condition,
    conditionNotes: notesFor(props.condition, props.conditionNotes),
    videos: [],
    status: "available",
    promotion: null,
    featured: null,
    financing: { accepted: false, note: "" },
    createdOn: props.createdOn,
  });
}

/**
 * Precio normal (A1, A7). Bajarlo por debajo de una oferta vigente o futura se rechaza con
 * `promotion.not_a_discount` (ADR-0014 punto 2): el panel ofrece quitar o ajustar la oferta, nunca la anula
 * en silencio. Una oferta que ya venció no aplica a nadie: se descarta en lugar de bloquear el cambio.
 */
export const changePrice = (
  product: Product,
  price: number,
  today: CalendarDate,
): Result<Product, ProductError> =>
  createProduct({
    ...product,
    price: priceOrZero(price),
    promotion:
      product.promotion !== null && product.promotion.endsOn < today ? null : product.promotion,
  });

/** Visible, agotado u oculto (A3, A4). */
export const changeStatus = (
  product: Product,
  status: ProductStatus,
): Result<Product, ProductError> => createProduct({ ...product, status });

/** Nuevo, reacondicionada o importada de segunda, con el estado del equipo (A6). */
export const changeCondition = (
  product: Product,
  condition: ProductCondition,
  conditionNotes: string,
): Result<Product, ProductError> =>
  createProduct({ ...product, condition, conditionNotes: notesFor(condition, conditionNotes) });

/**
 * Destaca el producto en el inicio desde hoy, con fecha de fin opcional (A9, ADR-0014 punto 4). Si ya
 * está destacado y no ha vencido, solo cambia la fecha de fin: conserva `since`, para que corregir la
 * fecha no lo vuelva "el último destacado" del inicio. Solo se destaca lo que se puede pedir.
 */
export function featureProduct(
  product: Product,
  today: CalendarDate,
  until: CalendarDate | null,
): Result<Product, ProductError | FeatureError> {
  const current = product.featured;
  const stillFeatured = current !== null && (current.until === null || current.until >= today);
  if (!stillFeatured && !isAvailable(product)) return err({ code: "featured.not_available" });
  return createProduct({
    ...product,
    featured: { since: stillFeatured ? current.since : today, until },
  });
}

export const unfeatureProduct = (product: Product): Result<Product, ProductError> =>
  createProduct({ ...product, featured: null });

/**
 * Pone una oferta por porcentaje o precio final (A10, A13). Usa `createPromotion`, la misma función que
 * la vista previa del panel (ADR-0014 punto 3), así que lo guardado es lo que se vio.
 */
export function applyPromotion(
  product: Product,
  discount: DiscountInput,
  period: PromotionPeriod,
  today: CalendarDate,
): Result<Product, PromotionError | ProductError> {
  const promotion = createPromotion(product.price, discount, period, today);
  if (!promotion.ok) return promotion;
  return createProduct({ ...product, promotion: promotion.value });
}

/** Quita la oferta en cualquier momento, antes de su fecha de fin (A12). */
export const removePromotion = (product: Product): Result<Product, ProductError> =>
  createProduct({ ...product, promotion: null });

/** Acepta financiamiento y su nota opcional (A11). Sin financiamiento, la nota no se guarda. */
export const changeFinancing = (
  product: Product,
  accepted: boolean,
  note: string,
): Result<Product, ProductError> =>
  createProduct({ ...product, financing: { accepted, note: accepted ? note.trim() : "" } });

/** Los videos del producto, en orden (la galería los muestra después de las fotos). */
export const changeVideos = (
  product: Product,
  videos: readonly ProductVideo[],
): Result<Product, ProductError> =>
  createProduct({ ...product, videos: describedVideos(videos, product.name) });

/**
 * Nombre, categoría, referencia, descripción, puntos clave, especificaciones, fotos y modelo (A1). El
 * slug no cambia: los enlaces ya compartidos siguen funcionando (ADR-0015).
 */
export const editProductDetails = (
  product: Product,
  details: ProductDetails,
): Result<Product, ProductError> => createProduct({ ...product, ...normalizedDetails(details) });
