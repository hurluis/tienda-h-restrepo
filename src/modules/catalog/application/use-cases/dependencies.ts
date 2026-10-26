import type { Clock } from "@/shared/kernel";

import type {
  CategoryRepository,
  PhotoReader,
  PhotoStore,
  ProductEditor,
  ProductRepository,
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
