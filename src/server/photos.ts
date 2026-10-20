import "server-only";

import { cacheLife } from "next/cache";
import { z } from "zod";

import { container } from "./container";

export interface StoredPhoto {
  /** Con un búfer propio, como lo recibe `Response`. */
  readonly content: Uint8Array<ArrayBuffer>;
  readonly contentType: string;
}

// Con la misma forma que el dominio (8-4-4-4-12 en hexadecimal): lo demás no llega a la caché.
const photoId = z.guid();

/**
 * Foto subida desde el panel, para la ruta pública `/fotos/<id>`. Una foto no cambia nunca (si cambia, es
 * otra foto con otro id), así que se guarda en la caché de Next.js sin vencimiento (ADR-0006). `null` si el
 * id no es un uuid o no existe.
 */
export async function findProductPhoto(id: string): Promise<StoredPhoto | null> {
  const parsed = photoId.safeParse(id);
  return parsed.success ? findPhotoById(parsed.data.toLowerCase()) : null;
}

async function findPhotoById(id: string): Promise<StoredPhoto | null> {
  "use cache";
  const photo = await container().catalog.findProductPhoto(id);
  if (photo === null) {
    // Una que no existe no se recuerda por mucho tiempo: los ids inventados no se acumulan en la caché.
    cacheLife("minutes");
    return null;
  }
  cacheLife("max");
  return { content: new Uint8Array(photo.content), contentType: photo.contentType };
}
