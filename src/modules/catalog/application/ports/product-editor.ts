import type { Result } from "@/shared/kernel";

import type { Product } from "../../domain";

/** La base rechazó la escritura: la sesión del panel no sirve o venció (ADR-0020). */
export type CatalogWriteError = { readonly code: "catalog_write.unauthorized" };

/**
 * Puerto de escritura del catálogo para el panel. Guarda productos completos, con sus fotos en orden,
 * todos o ninguno (ADR-0020): sirve para editar uno o para un descuento por categoría (A13).
 * Recibe entre 1 y 500 productos ya validados por el dominio.
 */
export interface ProductEditor {
  save(products: readonly Product[]): Promise<Result<void, CatalogWriteError>>;
}
