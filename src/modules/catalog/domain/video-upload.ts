import { err, ok, type Result } from "@/shared/kernel";

/**
 * Reglas de un video que se sube como archivo desde el panel (ADR-0023). La política llega de fuera
 * (`src/shared/config/video-upload.ts`) para que el navegador, el servidor y el bucket usen los mismos
 * tipos y el mismo tamaño; el dominio solo decide si una solicitud la cumple.
 */
export interface VideoUploadPolicy {
  /** Tipos MIME permitidos y la extensión que le corresponde a cada uno, sin punto. */
  readonly extensionByType: Readonly<Record<string, string>>;
  readonly maxBytes: number;
}

/** Lo que el navegador dice del archivo; no se confía en ello más que para decidir si se firma la subida. */
export interface VideoUploadRequest {
  readonly fileName: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
}

export type VideoUploadError =
  | { readonly code: "video_upload.empty" }
  | { readonly code: "video_upload.too_large"; readonly maxBytes: number }
  | { readonly code: "video_upload.quicktime" }
  | { readonly code: "video_upload.invalid_type" }
  | { readonly code: "video_upload.extension_mismatch" };

export interface AcceptedVideoUpload {
  /** Tipo MIME normalizado: el que se declara al subir el archivo. */
  readonly contentType: string;
  /** Extensión con la que se nombra el objeto, sin punto. */
  readonly extension: string;
}

const QUICKTIME_TYPE = "video/quicktime";
const QUICKTIME_EXTENSION = "mov";

/** Extensión del nombre en minúsculas, sin punto; vacía si no tiene. */
export function fileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot < 0 ? "" : fileName.slice(dot + 1).toLowerCase();
}

/**
 * Algunos sistemas no declaran el tipo de un `.mp4` o `.webm` (el navegador lo deja vacío): se deduce de
 * la extensión. `null` si la extensión no es de un tipo permitido.
 */
export function videoTypeFromExtension(fileName: string, policy: VideoUploadPolicy): string | null {
  const extension = fileExtension(fileName);
  return (
    Object.keys(policy.extensionByType).find(
      (type) => policy.extensionByType[type] === extension,
    ) ?? null
  );
}

/**
 * Decide si se puede subir el archivo. Primero el formato (un `.mov` de 80 MB es "formato", no "pesado") y
 * después el tamaño. El nombre del archivo solo se compara con el tipo: el nombre del objeto en el
 * almacenamiento lo genera el servidor, nunca sale de aquí.
 */
export function validateVideoUpload(
  request: VideoUploadRequest,
  policy: VideoUploadPolicy,
): Result<AcceptedVideoUpload, VideoUploadError> {
  const contentType = request.mimeType.trim().toLowerCase();
  const extension = fileExtension(request.fileName);
  if (contentType === QUICKTIME_TYPE || extension === QUICKTIME_EXTENSION) {
    return err({ code: "video_upload.quicktime" });
  }
  // `hasOwn`: el tipo llega del navegador y "constructor" o "__proto__" no son tipos permitidos.
  if (!Object.hasOwn(policy.extensionByType, contentType)) {
    return err({ code: "video_upload.invalid_type" });
  }
  if (extension !== policy.extensionByType[contentType]) {
    return err({ code: "video_upload.extension_mismatch" });
  }
  if (!Number.isSafeInteger(request.sizeBytes) || request.sizeBytes <= 0) {
    return err({ code: "video_upload.empty" });
  }
  if (request.sizeBytes > policy.maxBytes) {
    return err({ code: "video_upload.too_large", maxBytes: policy.maxBytes });
  }
  return ok({ contentType, extension });
}
