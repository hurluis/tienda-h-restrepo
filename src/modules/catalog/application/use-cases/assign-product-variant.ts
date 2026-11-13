import { err, ok, type Result } from "@/shared/kernel";
import {
  validateVariant,
  validateVariantMembers,
  type Product,
  type VariantGroup,
} from "../../domain";
import type { AssignProductVariantInput, VariantOperationError } from "../variant-input";
import type { VariantDependencies } from "./variant-dependencies";

const membersOf = (group: VariantGroup, products: readonly Product[]) =>
  products.filter((product) => product.variant?.groupId === group.id);

export function makeAssignProductVariant({
  products,
  variantGroups,
  variantEditor,
}: VariantDependencies) {
  return async function assignProductVariant(
    input: AssignProductVariantInput,
  ): Promise<Result<void, VariantOperationError>> {
    const [all, groups] = await Promise.all([products.findAll(), variantGroups.findAll()]);
    const product = all.find((item) => item.id === input.productId);
    if (product === undefined) return err({ code: "variant.product_not_found" });
    const groupId = input.groupId ?? product.variant?.groupId;
    if (groupId === undefined) return ok(undefined);
    const group = groups.find((item) => item.id === groupId);
    if (group === undefined) return err({ code: "variant.group_not_found" });
    const members = membersOf(group, all).filter((item) => item.id !== product.id);
    if (input.groupId !== null) {
      if (product.variant !== null && product.variant.groupId !== group.id)
        return err({ code: "variant.already_grouped" });
      const position =
        product.variant?.position ??
        Math.max(-1, ...members.map((item) => item.variant!.position)) + 1;
      const checked = validateVariant(group, {
        groupId: group.id,
        options: input.options,
        position,
      });
      if (!checked.ok) return checked;
      members.push({ ...product, variant: checked.value });
    }
    const valid = validateVariantMembers(group, members);
    if (!valid.ok) return valid;
    return variantEditor.save(group, members);
  };
}
