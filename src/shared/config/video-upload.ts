/**
 * Qué videos se pueden subir como archivo desde el panel (ADR-0023). La misma política la aplican el
 * navegador (antes de subir) y el servidor (antes de firmar), y la repite el bucket `videos` de la migración
 * `20261105120000_tienda_bucket_videos.sql`: si cambian los tipos o el tamaño, cambian los tres. Las
 * extensiones tienen que ser las que acepta `isValidVideoSource` del dominio (`.mp4` y `.webm`).
 */

/** Bucket público de Supabase Storage donde caen los videos. Su URL pública cuelga de `VIDEO_FILE_URL_PREFIXES`. */
export const VIDEO_UPLOAD_BUCKET = "videos";

/**
 * Tamaño máximo de un video: 50 MB, el límite global de archivo del plan gratuito de Supabase Storage.
 * ponytail: una subida normal (un solo PUT) a 50 MB aguanta una conexión móvil razonable; con un plan de
 * pago, subir el límite del proyecto y del bucket y pasar a subida reanudable (TUS) para videos más pesados.
 */
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

/** Tipo MIME permitido y la extensión que le corresponde. QuickTime (.mov del iPhone) no se admite. */
export const VIDEO_UPLOAD_EXTENSIONS = {
  "video/mp4": "mp4",
  "video/webm": "webm",
} as const;

/** Valor del atributo `accept` del selector de archivos. */
export const VIDEO_UPLOAD_ACCEPT = Object.keys(VIDEO_UPLOAD_EXTENSIONS).join(",");

/** Política para `validateVideoUpload` (dominio del catálogo). */
export const VIDEO_UPLOAD_POLICY = {
  extensionByType: VIDEO_UPLOAD_EXTENSIONS,
  maxBytes: MAX_VIDEO_BYTES,
} as const;
