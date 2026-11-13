import type { ProductStatus, VariantError } from "../domain";
import type { CatalogWriteError } from "./ports";

export type VariantOperationError = VariantError | CatalogWriteError;
export interface SaveVariantGroupInput {
  readonly id?: string;
  readonly name: string;
  readonly dimensions: readonly string[];
  readonly variants: readonly {
    readonly productId: string;
    readonly options: Readonly<Record<string, string>>;
  }[];
}
export interface AssignProductVariantInput {
  readonly productId: string;
  readonly groupId: string | null;
  readonly options: Readonly<Record<string, string>>;
}
export interface DuplicateProductVariantInput {
  readonly productId: string;
  readonly options: Readonly<Record<string, string>>;
}
export interface VariantGroupDto {
  readonly id: string;
  readonly name: string;
  readonly dimensions: readonly string[];
  readonly createdOn: string;
  readonly products: readonly {
    readonly id: string;
    readonly reference: string;
    readonly name: string;
    readonly slug: string;
    readonly status: ProductStatus;
    readonly options: Readonly<Record<string, string>>;
    readonly position: number;
  }[];
}
