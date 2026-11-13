import type { Result } from "@/shared/kernel";
import type { VariantOperationError } from "../variant-input";
import type { VariantDependencies } from "./variant-dependencies";

export function makeDeleteVariantGroup({
  variantEditor,
}: Pick<VariantDependencies, "variantEditor">) {
  return async function deleteVariantGroup(
    id: string,
  ): Promise<Result<void, VariantOperationError>> {
    return variantEditor.remove(id);
  };
}
