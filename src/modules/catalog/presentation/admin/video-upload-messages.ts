import type { VideoUploadUnavailableError } from "../../application";
import type { VideoUploadError } from "../../domain";

import { formatMegabytes } from "./admin-messages";
import type { AdminFormError } from "./admin-form-state";
import type { VideoPutFailure } from "./upload-video";

/*
 * Textos de la subida de videos como archivo (ADR-0023), en palabras del dueño: qué pasó y qué hacer.
 * Cada `switch` es exhaustivo: un código nuevo no compila hasta tener su texto.
 */

const ALTERNATIVE = "o pega un enlace de YouTube o Vimeo";

export const VIDEO_UPLOAD_UNAVAILABLE_MESSAGE =
  "La subida de archivos no está disponible en este entorno; pega un enlace.";

export const VIDEO_UPLOAD_PREPARE_FAILED_MESSAGE =
  "No se pudo preparar la subida. Revisa la conexión e inténtalo de nuevo.";

export const VIDEO_UPLOAD_DONE_MESSAGE =
  "Video subido. Recuerda guardar el producto para publicarlo.";

export const VIDEO_UPLOAD_CANCELED_MESSAGE = "Subida cancelada. No se agregó ningún video.";

const tooLarge = (sizeBytes: number | null, maxBytes: number) =>
  sizeBytes === null
    ? `El video pesa más de ${formatMegabytes(maxBytes)}, que es el máximo. Elige uno más corto o de menor calidad, ${ALTERNATIVE}.`
    : `El video pesa ${formatMegabytes(sizeBytes)} y el máximo es ${formatMegabytes(maxBytes)}. Elige uno más corto o de menor calidad, ${ALTERNATIVE}.`;

/**
 * Por qué no se acepta el archivo, antes o después de subirlo. `sizeBytes` es el peso del archivo elegido
 * (`null` si no se conoce) y se muestra junto con el máximo.
 */
export function videoUploadErrorMessage(
  error: VideoUploadError | VideoUploadUnavailableError | AdminFormError,
  sizeBytes: number | null,
): string {
  switch (error.code) {
    case "video_upload.empty":
      return "El archivo está vacío. Elige otro video.";
    case "video_upload.too_large":
      return tooLarge(sizeBytes, error.maxBytes);
    case "video_upload.quicktime":
      return `Los videos .mov del iPhone no se admiten: elige un video en formato MP4 o WebM, ${ALTERNATIVE}.`;
    case "video_upload.invalid_type":
      return `Ese tipo de archivo no se admite. Elige un video en formato MP4 o WebM, ${ALTERNATIVE}.`;
    case "video_upload.extension_mismatch":
      return "El nombre del archivo no coincide con su formato: debe terminar en .mp4 o .webm.";
    case "video_upload.unavailable":
      return VIDEO_UPLOAD_UNAVAILABLE_MESSAGE;
    case "admin_form.unreadable":
      return "No pudimos leer la solicitud. Recarga la página e inténtalo de nuevo.";
  }
}

/** Por qué falló el envío del archivo al almacenamiento, ya con el permiso concedido. */
export function videoPutFailureMessage(
  reason: VideoPutFailure,
  sizeBytes: number,
  maxBytes: number,
): string {
  switch (reason) {
    case "network":
      return "Se perdió la conexión y el video no se subió completo. Revisa tu señal e inténtalo de nuevo.";
    case "too_large":
      return tooLarge(sizeBytes, maxBytes);
    case "expired":
      return "El permiso para subir este video venció. Pulsa Reintentar para pedir uno nuevo.";
    case "failed":
      return `El almacenamiento no aceptó el video. Inténtalo de nuevo; si sigue fallando, ${ALTERNATIVE}.`;
  }
}
