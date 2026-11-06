import { err, type Result } from "@/shared/kernel";

import { validateVideoUpload, type VideoUploadError, type VideoUploadRequest } from "../../domain";
import type { VideoUploadSignerError, VideoUploadTicket } from "../ports";

import type { VideoUploadDependencies } from "./dependencies";

/** La subida de archivos necesita la clave de servicio del almacenamiento; sin ella no hay a quién pedir la firma. */
export type VideoUploadUnavailableError = { readonly code: "video_upload.unavailable" };

export type RequestVideoUploadError =
  VideoUploadError | VideoUploadUnavailableError | VideoUploadSignerError;

/**
 * Prepara la subida de un video desde el panel (ADR-0023): vuelve a validar tipo y tamaño (el navegador ya
 * lo hizo, pero no se le cree), le pone al archivo un nombre que genera el servidor y pide la URL firmada.
 * La sesión del panel la comprueba quien llama, antes de entrar aquí.
 *
 * ponytail: un archivo subido que luego no se guarda en ningún producto, o un video que se quita de un
 * producto, queda en el bucket (nadie lo borra) y tampoco hay límite de firmas por sesión. Si crece, una
 * tarea programada que borre los objetos que ningún `product_videos` use en 7 días (ADR-0023).
 */
export function makeRequestVideoUpload({ signer, policy, newObjectId }: VideoUploadDependencies) {
  return async function requestVideoUpload(
    request: VideoUploadRequest,
  ): Promise<Result<VideoUploadTicket, RequestVideoUploadError>> {
    const accepted = validateVideoUpload(request, policy);
    if (!accepted.ok) return accepted;
    if (signer === null) return err({ code: "video_upload.unavailable" });
    return signer.createUpload(`${newObjectId()}.${accepted.value.extension}`);
  };
}
