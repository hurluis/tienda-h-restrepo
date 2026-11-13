import { LOCALE } from "@/shared/kernel";

import type {
  AdminProductError,
  BulkChangeError,
  BulkSkipReasonDto,
  DateField,
  PhotoUploadError,
} from "../../application";
import {
  MAX_DISCOUNT_PERCENT,
  MIN_DISCOUNT_PERCENT,
  PRODUCT_NAME_MAX_LENGTH,
  PRODUCT_MAX_VIDEOS,
  PRODUCT_NAME_MIN_LENGTH,
  type ProductField,
  type ProductIssueCode,
  type PromotionError,
  VIDEO_TITLE_MAX_LENGTH,
} from "../../domain";

import type { AdminFormError } from "./admin-form-state";

/*
 * Textos del panel para cada código de error, en palabras del dueño: qué pasó y qué hacer. Cada
 * `switch` es exhaustivo: un código nuevo no compila hasta tener su texto.
 */

export const ADMIN_FAILED_MESSAGE =
  "No se pudo guardar. Revisa la conexión e inténtalo de nuevo; lo que escribiste sigue aquí.";

export const SESSION_EXPIRED_MESSAGE =
  "Tu sesión venció. Vuelve a ingresar para guardar los cambios.";

const UNREADABLE_FORM_MESSAGE =
  "No pudimos leer el formulario. Recarga la página e inténtalo de nuevo.";

export function productIssueMessage(code: ProductIssueCode): string {
  switch (code) {
    case "product.name_length":
      return `Escribe un nombre de ${PRODUCT_NAME_MIN_LENGTH} a ${PRODUCT_NAME_MAX_LENGTH} caracteres.`;
    case "product.price_required":
      return "Escribe el precio normal en pesos, mayor que 0.";
    case "product.image_required":
      return "Agrega al menos una foto.";
    case "product.image_src_empty":
      return "Una de las fotos no quedó bien subida. Quítala y vuelve a agregarla.";
    case "product.too_many_videos":
      return `Puedes agregar hasta ${PRODUCT_MAX_VIDEOS} videos por producto.`;
    case "product.video_invalid":
      return `Revisa los videos: cada uno necesita un enlace válido y un título de hasta ${VIDEO_TITLE_MAX_LENGTH} caracteres.`;
    case "product.specification_incomplete":
      return "Cada especificación necesita nombre y valor, separados por dos puntos (Velocidad: 45 ppm).";
    case "product.variant_invalid":
      return "Revisa el grupo, los valores y el orden de la variante.";
    case "product.highlight_empty":
      return "Quita los puntos clave vacíos.";
    case "product.featured_invalid_period":
      return "La fecha de fin del destacado debe ser hoy o un día después.";
    case "promotion.invalid_percent":
      return `El descuento debe ser un número entero entre ${MIN_DISCOUNT_PERCENT} % y ${MAX_DISCOUNT_PERCENT} %.`;
    case "promotion.invalid_price":
      return "El precio con oferta debe ser un valor en pesos mayor que 0.";
    case "promotion.not_a_discount":
      return "La oferta debe quedar por debajo del precio normal.";
    case "promotion.discount_too_large":
      return `La oferta no puede bajar más del ${MAX_DISCOUNT_PERCENT} % del precio normal.`;
    case "promotion.invalid_period":
      return "La fecha de inicio de la oferta debe ser antes de la fecha de fin.";
  }
}

export function promotionErrorMessage(error: PromotionError): string {
  switch (error.code) {
    case "promotion.invalid_percent":
      return `El descuento debe ser un número entero entre ${error.min} % y ${error.max} %.`;
    case "promotion.discount_too_large":
      return `La oferta no puede bajar más del ${error.maxPercent} % del precio normal.`;
    case "promotion.already_ended":
      return "Esa fecha de fin ya pasó. Elige hoy o un día después.";
    case "promotion.invalid_price":
    case "promotion.not_a_discount":
    case "promotion.invalid_period":
      return productIssueMessage(error.code);
  }
}

function dateMessage(field: DateField): string {
  switch (field) {
    case "startsOn":
      return "Revisa la fecha de inicio de la oferta.";
    case "endsOn":
      return "Elige hasta qué día va la oferta.";
    case "until":
      return "Revisa la fecha de fin del destacado.";
  }
}

function videoMessage(index: number, reason: "invalid_url" | "host_not_allowed"): string {
  switch (reason) {
    case "invalid_url":
      return `El video ${index + 1} no tiene un enlace válido. Pega un enlace de YouTube o Vimeo, o un enlace directo a un archivo .mp4 o .webm.`;
    case "host_not_allowed":
      return `El video ${index + 1} está en un sitio que la tienda no admite. Súbelo a YouTube o Vimeo, o al almacenamiento de la tienda.`;
  }
}

export function adminProductErrorMessage(error: AdminProductError | AdminFormError): string {
  switch (error.code) {
    case "admin_product.not_found":
      return "Este producto ya no existe. Vuelve a la lista de productos.";
    case "admin_product.reference_taken":
      return `La referencia ${error.reference} ya la usa otro producto. Escribe otra.`;
    case "reference.invalid":
      return "La referencia lleva de 2 a 32 letras sin tildes, números o guiones, como MF-4501.";
    case "admin_product.invalid_date":
      return dateMessage(error.field);
    case "admin_product.category_not_found":
      return "Elige una categoría de la lista.";
    case "admin_product.invalid_video":
      return videoMessage(error.index, error.reason);
    case "featured.not_available":
      return "Solo se puede destacar un producto disponible.";
    case "promotion.invalid_percent":
    case "promotion.invalid_price":
    case "promotion.not_a_discount":
    case "promotion.discount_too_large":
    case "promotion.invalid_period":
    case "promotion.already_ended":
      return promotionErrorMessage(error);
    case "product.invalid":
      return error.issues.map((issue) => productIssueMessage(issue.code)).join(" ");
    case "catalog_write.unauthorized":
      return SESSION_EXPIRED_MESSAGE;
    case "admin_form.unreadable":
      return UNREADABLE_FORM_MESSAGE;
  }
}

/** Campos de los formularios del panel que pueden mostrar su propio error. */
export type AdminField = ProductField | "reference" | "categoryId" | DateField;

function messagesByField(error: AdminProductError | AdminFormError): Map<AdminField, string> {
  switch (error.code) {
    case "product.invalid": {
      const fields = new Map<AdminField, string>();
      for (const issue of error.issues) {
        const before = fields.get(issue.field);
        const message = productIssueMessage(issue.code);
        fields.set(issue.field, before === undefined ? message : `${before} ${message}`);
      }
      return fields;
    }
    case "reference.invalid":
    case "admin_product.reference_taken":
      return new Map([["reference", adminProductErrorMessage(error)]]);
    case "admin_product.category_not_found":
      return new Map([["categoryId", adminProductErrorMessage(error)]]);
    case "admin_product.invalid_video":
      return new Map([["videos", adminProductErrorMessage(error)]]);
    case "admin_product.invalid_date":
      return new Map([[error.field, dateMessage(error.field)]]);
    default:
      return new Map();
  }
}

/**
 * Reparte un error entre los campos que lo causaron y que el formulario muestra (`shown`), para
 * marcarlos y llevar el foco al primero, y un texto general con todo lo demás.
 */
export function adminFieldErrors(
  error: AdminProductError | AdminFormError | null,
  shown: readonly AdminField[],
): { readonly fields: Partial<Record<AdminField, string>>; readonly general: string | null } {
  if (error === null) return { fields: {}, general: null };
  const byField = messagesByField(error);
  if (byField.size === 0) return { fields: {}, general: adminProductErrorMessage(error) };
  const fields: Partial<Record<AdminField, string>> = {};
  const rest: string[] = [];
  for (const [field, message] of byField) {
    if (shown.includes(field)) fields[field] = message;
    else rest.push(message);
  }
  return { fields, general: rest.length === 0 ? null : rest.join(" ") };
}

/** El precio nuevo deja la oferta inválida: el panel ofrece quitarla o ajustarla (ADR-0014 punto 2). */
export const isOfferConflict = (error: AdminProductError | AdminFormError | null): boolean =>
  error?.code === "product.invalid" && error.issues.some((issue) => issue.field === "promotion");

const megabytes = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });

export const formatMegabytes = (bytes: number): string =>
  `${megabytes.format(bytes / 1_048_576)} MB`;

export const PHOTO_UNREADABLE_MESSAGE =
  "No se pudo leer una de las fotos. Prueba con otra o tómala de nuevo.";

export const PHOTO_FAILED_MESSAGE =
  "No se pudo subir una de las fotos. Revisa la conexión e inténtalo de nuevo.";

export function photoUploadErrorMessage(error: PhotoUploadError | AdminFormError): string {
  switch (error.code) {
    case "photo.empty":
      return "Una de las fotos está vacía. Elige otra.";
    case "photo.too_large":
      return `Una de las fotos pesa más de ${formatMegabytes(error.maxBytes)}. Elige otra más liviana.`;
    case "photo.unsupported_type":
      return "Solo se aceptan fotos JPG, PNG o WebP.";
    case "catalog_write.unauthorized":
      return SESSION_EXPIRED_MESSAGE;
    case "admin_form.unreadable":
      return PHOTO_UNREADABLE_MESSAGE;
  }
}

export function bulkErrorMessage(error: BulkChangeError | AdminFormError): string {
  switch (error.code) {
    case "bulk.no_products":
      return "No hay productos para cambiar: elige una categoría con productos visibles o marca al menos uno.";
    case "admin_product.invalid_date":
    case "admin_product.category_not_found":
    case "catalog_write.unauthorized":
    case "admin_form.unreadable":
      return adminProductErrorMessage(error);
    case "promotion.invalid_percent":
    case "promotion.invalid_price":
    case "promotion.invalid_period":
    case "promotion.already_ended":
      return promotionErrorMessage(error);
  }
}

/** Por qué un producto quedó sin cambiar en un descuento a varios; va después de su nombre. */
export function bulkSkipMessage(reason: BulkSkipReasonDto): string {
  switch (reason.code) {
    case "admin_product.not_found":
      return "ya no existe";
    case "promotion.none":
      return "no tenía oferta";
    case "promotion.not_a_discount":
      return "con ese descuento el precio no baja";
    case "promotion.discount_too_large":
      return `quedaría con más del ${reason.maxPercent} % de descuento`;
    case "promotion.invalid_price":
      return "con ese descuento el precio quedaría en $ 0";
    case "product.invalid":
      return "sus datos no cumplen las reglas del catálogo";
  }
}
