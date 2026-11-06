/**
 * Dónde pueden estar los videos que se suben como archivo (.mp4, .webm): el almacenamiento público del
 * proyecto de Supabase de la tienda. Si cambia, cambian también la CSP `media-src` de `next.config.ts` y
 * la restricción `check` de `tienda.product_videos`.
 */
export const VIDEO_FILE_URL_PREFIXES = [
  "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/",
] as const;

/**
 * Origen del almacenamiento de Supabase de la tienda, derivado del prefijo para no repetir la referencia
 * del proyecto. De él salen la URL de las subidas firmadas (ADR-0023) y el `connect-src` del panel.
 */
export const VIDEO_STORAGE_ORIGIN = new URL(VIDEO_FILE_URL_PREFIXES[0]).origin;
