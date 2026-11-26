import { businessDateOf, err, ok, type Result } from "@/shared/kernel";
import {
  nextProductReference,
  parseProductId,
  productSlug,
  slugify,
  uniqueSlug,
  validateVariant,
  validateVariantMembers,
  type Product,
  type VariantGroup,
} from "../../domain";
import type { DuplicateProductVariantInput, VariantOperationError } from "../variant-input";
import type { VariantDependencies } from "./variant-dependencies";

const membersOf = (group: VariantGroup, products: readonly Product[]) =>
  products.filter((product) => product.variant?.groupId === group.id);

export function makeDuplicateProductVariant({
  products,
  categories,
  variantGroups,
  variantEditor,
  clock,
  newProductId,
}: VariantDependencies) {
  return async function duplicateProductVariant(
    input: DuplicateProductVariantInput,
  ): Promise<Result<{ readonly id: string }, VariantOperationError>> {
    const [all, groups, allCategories] = await Promise.all([
      products.findAll(),
      variantGroups.findAll(),
      categories.findAll(),
    ]);
    const source = all.find((item) => item.id === input.productId);
    if (source === undefined) return err({ code: "variant.product_not_found" });
    const group = groups.find((item) => item.id === source.variant?.groupId);
    if (group === undefined) return err({ code: "variant.group_not_found" });
    const members = membersOf(group, all);
    const variant = validateVariant(group, {
      groupId: group.id,
      options: input.options,
      position: Math.max(-1, ...members.map((item) => item.variant!.position)) + 1,
    });
    if (!variant.ok) return variant;
    const id = parseProductId(newProductId());
    if (!id.ok) throw new Error("El generador de identificadores devolvió un id vacío");
    const reference = nextProductReference(
      allCategories.find((category) => category.id === source.categoryId)?.slug ??
        slugify(source.categoryId),
      all.map((product) => product.reference),
    );
    const today = businessDateOf(clock.now());
    const variantName = [
      group.name,
      ...group.dimensions.map((dimension) => variant.value.options[dimension]),
    ].join(" ");
    const copy: Product = {
      ...source,
      id: id.value,
      reference,
      slug: uniqueSlug(
        productSlug(variantName, reference),
        new Set(all.map((product) => product.slug)),
      ),
      images: source.images.map((image) => ({ ...image, alt: "" })),
      promotion: null,
      featured: null,
      status: "available",
      createdOn: today,
      updatedOn: today,
      variant: variant.value,
    };
    const valid = validateVariantMembers(group, [...members, copy]);
    if (!valid.ok) return valid;
    const saved = await variantEditor.save(group, [...members, copy]);
    return saved.ok ? ok({ id: copy.id }) : saved;
  };
}
