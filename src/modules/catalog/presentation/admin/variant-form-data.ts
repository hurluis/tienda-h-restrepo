import type { SaveVariantGroupInput } from "../../application";

export const VARIANT_FIELDS = {
  operation: "variantOperation",
  groupId: "variantGroupId",
  name: "variantName",
  dimension: "variantDimension",
  productId: "variantProductId",
  member: "variantMember",
  option: (index: number) => `variantOption:${index}`,
  memberOption: (productId: string, index: number) => `variantMemberOption:${productId}:${index}`,
} as const;

const text = (form: FormData, key: string): string | null => {
  const value = form.get(key);
  return typeof value === "string" ? value : null;
};
const texts = (form: FormData, key: string): string[] | null => {
  const values = form.getAll(key);
  return values.every((value) => typeof value === "string") ? values : null;
};
const options = (dimensions: readonly string[], values: readonly (string | null)[]) =>
  values.some((value) => value === null)
    ? null
    : Object.fromEntries(dimensions.map((dimension, index) => [dimension, values[index] ?? ""]));

export type VariantRequest =
  | { readonly operation: "save"; readonly input: SaveVariantGroupInput }
  | { readonly operation: "delete"; readonly groupId: string }
  | {
      readonly operation: "assign";
      readonly input: {
        readonly productId: string;
        readonly groupId: string | null;
        readonly options: Readonly<Record<string, string>>;
      };
    }
  | {
      readonly operation: "duplicate";
      readonly input: {
        readonly productId: string;
        readonly options: Readonly<Record<string, string>>;
      };
    };

/** Lee valores y orden del formulario; el dominio valida dimensiones, pertenencia y combinaciones. */
export function readVariantRequest(form: FormData): VariantRequest | null {
  const F = VARIANT_FIELDS;
  const operation = text(form, F.operation);
  const groupId = text(form, F.groupId);
  if (operation === "delete") return groupId ? { operation, groupId } : null;
  const dimensions = texts(form, F.dimension);
  if (dimensions === null || dimensions.length > 3) return null;
  if (operation === "save") {
    const name = text(form, F.name);
    const members = texts(form, F.member);
    if (name === null || members === null) return null;
    const variants = members.map((productId) => ({
      productId,
      options: options(
        dimensions,
        dimensions.map((_, index) => text(form, F.memberOption(productId, index))),
      ),
    }));
    if (variants.some((variant) => variant.options === null)) return null;
    return {
      operation,
      input: {
        id: groupId || undefined,
        name,
        dimensions,
        variants: variants.map((variant) => ({ ...variant, options: variant.options ?? {} })),
      },
    };
  }
  const productId = text(form, F.productId);
  const selected = options(
    dimensions,
    dimensions.map((_, index) => text(form, F.option(index))),
  );
  if (!productId || selected === null) return null;
  if (operation === "assign")
    return { operation, input: { productId, groupId: groupId || null, options: selected } };
  return operation === "duplicate" ? { operation, input: { productId, options: selected } } : null;
}
