import type { Clock } from "@/shared/kernel";

import type { VideoUploadPolicy } from "../../domain";

import type {
  CategoryRepository,
  PhotoReader,
  PhotoStore,
  ProductEditor,
  ProductRepository,
  VideoUploadSigner,
} from "../ports";

/** Puertos que necesitan los casos de uso del catálogo. Se conectan en `src/server/container.ts`. */
export interface CatalogDependencies {
  readonly products: ProductRepository;
  readonly categories: CategoryRepository;
  readonly clock: Clock;
}

/**
 * Casos de uso de escritura del panel. `editor` escribe con la sesión del administrador, así que se
 * conecta por petición (ADR-0020).
 */
export interface CatalogAdminDependencies extends CatalogDependencies {
  readonly editor: ProductEditor;
  /** Identificador para un producto nuevo; por ejemplo, un uuid. */
  readonly newProductId: () => string;
  /** Dónde pueden estar los videos que son archivos: solo el almacenamiento de la tienda. */
  readonly videoFileUrlPrefixes: readonly string[];
}

export interface PhotoDependencies {
  readonly photoStore: PhotoStore;
  readonly photoReader: PhotoReader;
}

/** Subida de videos como archivo desde el panel (ADR-0023). */
export interface VideoUploadDependencies {
  /** `null` cuando el entorno no tiene la clave de servicio del almacenamiento: la subida no está disponible. */
  readonly signer: VideoUploadSigner | null;
  readonly policy: VideoUploadPolicy;
  /** Nombre único de cada archivo nuevo; por ejemplo, un uuid. */
  readonly newObjectId: () => string;
}
