import type { Result } from "@/shared/kernel";

/** Lo que recibe el navegador para subir un video: adónde mandar el archivo y con qué enlace se verá después. */
export interface VideoUploadTicket {
  /** URL firmada de un solo objeto: quien la tiene puede subir ese archivo, hasta que venza. */
  readonly uploadUrl: string;
  /** Enlace público del archivo, ya con la forma que acepta el dominio (`kind: "file"`). */
  readonly publicUrl: string;
}

export type VideoUploadSignerError = {
  readonly code: "video_upload.signing_failed";
  /** Causa breve y sin datos sensibles, solo para los registros del servidor: nunca llega al navegador. */
  readonly detail: string;
};

/**
 * Pide al almacenamiento una subida firmada para un objeto nuevo (ADR-0023). `objectName` lo genera
 * el servidor; el adaptador nunca recibe un nombre del navegador.
 */
export interface VideoUploadSigner {
  createUpload(objectName: string): Promise<Result<VideoUploadTicket, VideoUploadSignerError>>;
}
