import { z } from "zod";

/**
 * Forma de la solicitud de subida de un video tal como llega del panel: texto y un número entero. Si no la
 * cumple, se trata como alterada. Que el tipo, la extensión y el tamaño estén permitidos lo decide el
 * dominio (`validateVideoUpload`), con la misma política que usa el navegador.
 */
export const videoUploadRequestSchema = z.object({
  fileName: z.string().min(1).max(255),
  mimeType: z.string().max(100),
  sizeBytes: z.number().int().nonnegative(),
});
