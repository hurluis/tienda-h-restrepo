import { err, ok, type Result } from "@/shared/kernel";

declare const photoIdBrand: unique symbol;

/** Identificador de una foto subida desde el panel (uuid de la base de datos). */
export type PhotoId = string & { readonly [photoIdBrand]: "PhotoId" };

export const PHOTO_CONTENT_TYPES = ["image/webp", "image/jpeg", "image/png"] as const;
export type PhotoContentType = (typeof PHOTO_CONTENT_TYPES)[number];

/** Tope de una foto ya reducida en el navegador (1200 px, WebP): 1,5 MB, como la base de datos. */
export const PHOTO_MAX_BYTES = 1_572_864;

/** Foto lista para guardar: el tipo sale de su firma, no de lo que diga el navegador. */
export interface ProductPhoto {
  readonly content: Uint8Array;
  readonly contentType: PhotoContentType;
}

export type PhotoError =
  | { readonly code: "photo.empty" }
  | { readonly code: "photo.too_large"; readonly maxBytes: number }
  | { readonly code: "photo.unsupported_type" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function parsePhotoId(
  value: string,
): Result<PhotoId, { readonly code: "photo.invalid_id" }> {
  const normalized = value.toLowerCase();
  return UUID.test(normalized) ? ok(normalized as PhotoId) : err({ code: "photo.invalid_id" });
}

const startsWith = (bytes: Uint8Array, signature: readonly number[], offset = 0): boolean =>
  signature.every((byte, index) => bytes[offset + index] === byte);

const ascii = (text: string): number[] => [...text].map((char) => char.charCodeAt(0));

/** Tipo real de la imagen según sus bytes mágicos; `null` si no es WebP, JPEG ni PNG. */
export function detectPhotoType(bytes: Uint8Array): PhotoContentType | null {
  if (startsWith(bytes, ascii("RIFF")) && startsWith(bytes, ascii("WEBP"), 8)) return "image/webp";
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  return null;
}

/**
 * Valida una foto del panel (sección 4.2). Solo se aceptan WebP, JPEG y PNG por su firma, y el tipo que
 * declaró el navegador debe coincidir: el contenido se sirve después con ese tipo desde la tienda.
 */
export function validateProductPhoto(
  bytes: Uint8Array,
  declaredType: string,
): Result<ProductPhoto, PhotoError> {
  if (bytes.length === 0) return err({ code: "photo.empty" });
  if (bytes.length > PHOTO_MAX_BYTES) {
    return err({ code: "photo.too_large", maxBytes: PHOTO_MAX_BYTES });
  }
  const contentType = detectPhotoType(bytes);
  if (contentType === null || contentType !== declaredType.trim().toLowerCase()) {
    return err({ code: "photo.unsupported_type" });
  }
  return ok({ content: bytes, contentType });
}
