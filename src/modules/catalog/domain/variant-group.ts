import { type CalendarDate, err, ok, type Result } from "@/shared/kernel";

import type { Product } from "./product";
import type { ProductVariant } from "./product-variant";

export interface VariantGroup {
  readonly id: string;
  readonly name: string;
  readonly dimensions: readonly string[];
  readonly createdOn: CalendarDate;
}

export type VariantError = {
  readonly code:
    | "variant.invalid_group"
    | "variant.invalid_dimensions"
    | "variant.invalid_options"
    | "variant.duplicate_options"
    | "variant.invalid_position"
    | "variant.group_not_found"
    | "variant.product_not_found"
    | "variant.already_grouped"
    | "variant.invalid_order";
};

export function createVariantGroup(group: VariantGroup): Result<VariantGroup, VariantError> {
  if (group.id.trim() === "" || group.name.trim() === "" || group.name.trim().length > 120) {
    return err({ code: "variant.invalid_group" });
  }
  const dimensions = group.dimensions.map((name) => name.trim());
  if (
    dimensions.length < 1 ||
    dimensions.length > 3 ||
    dimensions.some((name) => name === "" || name.length > 40) ||
    new Set(dimensions).size !== dimensions.length
  ) {
    return err({ code: "variant.invalid_dimensions" });
  }
  return ok({ ...group, name: group.name.trim(), dimensions });
}

export function validateVariant(
  group: VariantGroup,
  variant: ProductVariant,
): Result<ProductVariant, VariantError> {
  if (
    variant.groupId !== group.id ||
    Object.keys(variant.options).length !== group.dimensions.length ||
    group.dimensions.some(
      (name) =>
        !Object.hasOwn(variant.options, name) ||
        variant.options[name]!.trim() === "" ||
        variant.options[name]!.trim().length > 40,
    )
  ) {
    return err({ code: "variant.invalid_options" });
  }
  if (!Number.isSafeInteger(variant.position) || variant.position < 0) {
    return err({ code: "variant.invalid_position" });
  }
  return ok({
    ...variant,
    options: Object.fromEntries(
      group.dimensions.map((name) => [name, variant.options[name]!.trim()]),
    ),
  });
}

export function validateVariantMembers(
  group: VariantGroup,
  products: readonly Product[],
): Result<void, VariantError> {
  const combinations = new Set<string>();
  const ids = new Set<string>();
  const positions = new Set<number>();
  for (const product of products) {
    if (product.variant === null) return err({ code: "variant.invalid_options" });
    const checked = validateVariant(group, product.variant);
    if (!checked.ok) return checked;
    const combination = JSON.stringify(group.dimensions.map((name) => checked.value.options[name]));
    if (combinations.has(combination)) return err({ code: "variant.duplicate_options" });
    if (ids.has(product.id) || positions.has(checked.value.position))
      return err({ code: "variant.invalid_order" });
    combinations.add(combination);
    ids.add(product.id);
    positions.add(checked.value.position);
  }
  return ok(undefined);
}

export interface VariantSelectorDimension {
  readonly dimension: string;
  readonly currentValue: string;
  readonly values: readonly {
    readonly value: string;
    readonly slug: string;
    readonly isCurrent: boolean;
    readonly status: "available" | "sold_out";
  }[];
}

/** Solo se ofrecen destinos disponibles y la ficha actual, incluso si está agotada. */
export function buildVariantSelector(
  group: VariantGroup,
  current: Product,
  products: readonly Product[],
): readonly VariantSelectorDimension[] {
  if (current.variant?.groupId !== group.id || current.status === "hidden") return [];
  const currentOptions = current.variant.options;
  const eligible = [current, ...products.filter((product) => product.id !== current.id)]
    .filter(
      (product) =>
        product.variant?.groupId === group.id &&
        (product.status === "available" ||
          (product.id === current.id && product.status === "sold_out")),
    )
    .sort((a, b) => a.variant!.position - b.variant!.position || a.id.localeCompare(b.id));
  const score = (product: Product) =>
    group.dimensions.filter((name) => product.variant!.options[name] === currentOptions[name])
      .length;
  return group.dimensions.map((dimension) => ({
    dimension,
    currentValue: currentOptions[dimension]!,
    values: [...new Set(eligible.map((product) => product.variant!.options[dimension]!))].map(
      (value) => {
        const candidates = eligible.filter(
          (product) => product.variant!.options[dimension] === value,
        );
        const target =
          value === currentOptions[dimension]
            ? current
            : candidates.sort(
                (a, b) =>
                  score(b) - score(a) ||
                  a.variant!.position - b.variant!.position ||
                  a.id.localeCompare(b.id),
              )[0]!;
        return {
          value,
          slug: target.slug,
          isCurrent: value === currentOptions[dimension],
          status: target.status === "available" ? "available" : "sold_out",
        };
      },
    ),
  }));
}

/** El representante se escoge después de filtrar, para respetar categoría, búsqueda y condición. */
export function collapseVariantGroups(products: readonly Product[]): Product[] {
  const representatives = new Map<string, Product>();
  for (const product of products) {
    const key =
      product.variant === null ? `product:${product.id}` : `group:${product.variant.groupId}`;
    const previous = representatives.get(key);
    if (
      previous === undefined ||
      (product.variant !== null &&
        previous.variant !== null &&
        (product.variant.position < previous.variant.position ||
          (product.variant.position === previous.variant.position &&
            product.id.localeCompare(previous.id) < 0)))
    ) {
      representatives.set(key, product);
    }
  }
  return [...representatives.values()];
}
