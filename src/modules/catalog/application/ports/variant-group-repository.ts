import type { Result } from "@/shared/kernel";

import type { Product, VariantError, VariantGroup } from "../../domain";
import type { CatalogWriteError } from "./product-editor";

export interface VariantGroupRepository {
  findAll(): Promise<readonly VariantGroup[]>;
}

/** Guarda el grupo y sustituye todos sus miembros en una sola escritura. */
export interface VariantGroupEditor {
  save(
    group: VariantGroup,
    products: readonly Product[],
  ): Promise<Result<void, CatalogWriteError | VariantError>>;
  remove(id: string): Promise<Result<void, CatalogWriteError | VariantError>>;
}
