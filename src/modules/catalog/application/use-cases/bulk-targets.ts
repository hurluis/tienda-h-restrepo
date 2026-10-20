import { err, ok, type Result } from "@/shared/kernel";

import { parseProductId, type Product, type ProductId } from "../../domain";
import type { BulkSkipDto } from "../admin-dto";
import type { BulkChangeError, BulkTarget } from "../admin-input";

import { findCategory } from "./admin-shared";
import type { CatalogDependencies } from "./dependencies";

export interface BulkTargets {
  readonly products: readonly Product[];
  /** Ids de la selección que no existen. */
  readonly missing: readonly BulkSkipDto[];
}

/**
 * Productos a los que apunta un cambio a varios (A13), en orden de referencia. De una categoría se
 * toman los visibles, salvo que `includeHidden` (quitar ofertas también limpia los ocultos); de una
 * selección, exactamente los elegidos.
 */
export async function resolveBulkTargets(
  target: BulkTarget,
  { products, categories }: Pick<CatalogDependencies, "products" | "categories">,
  { includeHidden }: { readonly includeHidden: boolean },
): Promise<Result<BulkTargets, BulkChangeError>> {
  const byReference = (a: Product, b: Product) => a.reference.localeCompare(b.reference);
  if ("categoryId" in target) {
    const [allProducts, allCategories] = await Promise.all([
      products.findAll(),
      categories.findAll(),
    ]);
    const category = findCategory(allCategories, target.categoryId);
    if (!category.ok) return category;
    const inCategory = allProducts
      .filter(
        (product) =>
          product.categoryId === category.value.id &&
          (includeHidden || product.status !== "hidden"),
      )
      .sort(byReference);
    return inCategory.length === 0
      ? err({ code: "bulk.no_products" })
      : ok({ products: inCategory, missing: [] });
  }

  const ids = [...new Set(target.productIds)];
  if (ids.length === 0) return err({ code: "bulk.no_products" });
  const valid = ids.flatMap((id): ProductId[] => {
    const parsed = parseProductId(id);
    return parsed.ok ? [parsed.value] : [];
  });
  const found = valid.length === 0 ? [] : await products.findByIds(valid);
  const foundIds = new Set<string>(found.map((product) => product.id));
  return ok({
    products: [...found].sort(byReference),
    missing: ids
      .filter((id) => !foundIds.has(id.trim()))
      .map((id): BulkSkipDto => ({
        id,
        reference: null,
        name: null,
        reason: { code: "admin_product.not_found" },
      })),
  });
}
