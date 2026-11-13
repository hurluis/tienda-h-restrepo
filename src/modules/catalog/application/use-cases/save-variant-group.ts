import { businessDateOf, err, ok, type Result } from "@/shared/kernel";
import {
  createVariantGroup,
  validateVariant,
  validateVariantMembers,
  type Product,
} from "../../domain";
import type { SaveVariantGroupInput, VariantOperationError } from "../variant-input";
import type { VariantDependencies } from "./variant-dependencies";

export function makeSaveVariantGroup({
  products,
  variantGroups,
  variantEditor,
  clock,
  newProductId,
}: VariantDependencies) {
  return async function saveVariantGroup(
    input: SaveVariantGroupInput,
  ): Promise<Result<{ readonly id: string }, VariantOperationError>> {
    const [all, groups] = await Promise.all([products.findAll(), variantGroups.findAll()]);
    const existing = groups.find((group) => group.id === input.id);
    if (input.id !== undefined && existing === undefined)
      return err({ code: "variant.group_not_found" });
    const group = createVariantGroup({
      id: existing?.id ?? newProductId(),
      name: input.name,
      dimensions: input.dimensions,
      createdOn: existing?.createdOn ?? businessDateOf(clock.now()),
    });
    if (!group.ok) return group;
    const members: Product[] = [];
    for (const [position, member] of input.variants.entries()) {
      const product = all.find((item) => item.id === member.productId);
      if (product === undefined) return err({ code: "variant.product_not_found" });
      if (product.variant !== null && product.variant.groupId !== group.value.id)
        return err({ code: "variant.already_grouped" });
      const variant = validateVariant(group.value, {
        groupId: group.value.id,
        options: member.options,
        position,
      });
      if (!variant.ok) return variant;
      members.push({ ...product, variant: variant.value });
    }
    const valid = validateVariantMembers(group.value, members);
    if (!valid.ok) return valid;
    const saved = await variantEditor.save(group.value, members);
    return saved.ok ? ok({ id: group.value.id }) : saved;
  };
}
