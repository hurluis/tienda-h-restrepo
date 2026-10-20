import type { Result } from "@/shared/kernel";

import type { PhotoId, ProductPhoto } from "../../domain";

import type { CatalogWriteError } from "./product-editor";

/**
 * Guarda una foto ya validada y devuelve la `src` con la que se sirve desde la tienda. La misma foto
 * subida dos veces se guarda una sola vez (ADR-0020).
 */
export interface PhotoStore {
  save(photo: ProductPhoto): Promise<Result<{ readonly src: string }, CatalogWriteError>>;
}

/** Lee una foto guardada para servirla (ruta pública de fotos). */
export interface PhotoReader {
  find(id: PhotoId): Promise<{ readonly content: Uint8Array; readonly contentType: string } | null>;
}
