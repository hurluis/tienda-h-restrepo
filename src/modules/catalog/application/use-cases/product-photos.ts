import type { Result } from "@/shared/kernel";

import { parsePhotoId, validateProductPhoto } from "../../domain";
import type { PhotoUploadError } from "../admin-input";

import type { PhotoDependencies } from "./dependencies";

/**
 * Sube una foto del panel (A2, ADR-0020). El navegador ya la redujo a 1200 px con fondo blanco; el
 * servidor solo confía en su firma y su tamaño. Devuelve la `src` que se guarda en el producto.
 */
export function makeUploadProductPhoto({ photoStore }: Pick<PhotoDependencies, "photoStore">) {
  return async function uploadProductPhoto(input: {
    readonly bytes: Uint8Array;
    readonly contentType: string;
  }): Promise<Result<{ readonly src: string }, PhotoUploadError>> {
    const photo = validateProductPhoto(input.bytes, input.contentType);
    if (!photo.ok) return photo;
    return photoStore.save(photo.value);
  };
}

/** Foto guardada para servirla en la ruta pública de fotos. `null` si el id no es un uuid o no existe. */
export function makeFindProductPhoto({ photoReader }: Pick<PhotoDependencies, "photoReader">) {
  return async function findProductPhoto(
    id: string,
  ): Promise<{ readonly content: Uint8Array; readonly contentType: string } | null> {
    const parsed = parsePhotoId(id);
    return parsed.ok ? photoReader.find(parsed.value) : null;
  };
}
