import type { VariantGroupDto } from "../variant-input";
import type { VariantDependencies } from "./variant-dependencies";

export function makeListVariantGroups({
  products,
  variantGroups,
}: Pick<VariantDependencies, "products" | "variantGroups">) {
  return async function listVariantGroups(): Promise<readonly VariantGroupDto[]> {
    const [all, groups] = await Promise.all([products.findAll(), variantGroups.findAll()]);
    return groups.map((group) => ({
      ...group,
      products: all
        .filter((product) => product.variant?.groupId === group.id)
        .sort((a, b) => a.variant!.position - b.variant!.position || a.id.localeCompare(b.id))
        .map((product) => ({
          id: product.id,
          reference: product.reference,
          name: product.name,
          slug: product.slug,
          status: product.status,
          options: product.variant!.options,
          position: product.variant!.position,
        })),
    }));
  };
}
