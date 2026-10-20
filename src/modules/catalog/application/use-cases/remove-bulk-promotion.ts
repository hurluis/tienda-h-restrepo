import { ok, type Result } from "@/shared/kernel";

import { type Product, removePromotion } from "../../domain";
import type { BulkResultDto, BulkSkipDto } from "../admin-dto";
import type { BulkChangeError, BulkRemovalInput } from "../admin-input";

import { resolveBulkTargets } from "./bulk-targets";
import type { CatalogAdminDependencies } from "./dependencies";

/**
 * Quita las ofertas de varios productos a la vez (A12, A13), también de los ocultos de la categoría.
 * Se guardan juntos, en una sola escritura; los que no tenían oferta se informan.
 */
export function makeRemoveBulkPromotion({
  products,
  categories,
  editor,
}: Pick<CatalogAdminDependencies, "products" | "categories" | "editor">) {
  return async function removeBulkPromotion(
    input: BulkRemovalInput,
  ): Promise<Result<BulkResultDto, BulkChangeError>> {
    const targets = await resolveBulkTargets(
      input.target,
      { products, categories },
      { includeHidden: true },
    );
    if (!targets.ok) return targets;

    const changed: Product[] = [];
    const skipped: BulkSkipDto[] = [...targets.value.missing];
    for (const product of targets.value.products) {
      const result = product.promotion === null ? null : removePromotion(product);
      if (result?.ok === true) {
        changed.push(result.value);
      } else {
        skipped.push({
          id: product.id,
          reference: product.reference,
          name: product.name,
          reason: { code: result === null ? "promotion.none" : "product.invalid" },
        });
      }
    }

    if (changed.length > 0) {
      const saved = await editor.save(changed);
      if (!saved.ok) return saved;
    }
    return ok({ changed: changed.length, skipped });
  };
}
