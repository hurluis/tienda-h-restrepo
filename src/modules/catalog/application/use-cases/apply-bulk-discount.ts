import { businessDateOf, err, ok, type Result } from "@/shared/kernel";

import {
  applyPromotion,
  type DiscountInput,
  type Product,
  type ProductError,
  type PromotionError,
} from "../../domain";
import type { BulkResultDto, BulkSkipDto, BulkSkipReasonDto } from "../admin-dto";
import type { BulkChangeError, BulkDiscountInput } from "../admin-input";

import { parsePeriod } from "./admin-shared";
import { resolveBulkTargets } from "./bulk-targets";
import type { CatalogAdminDependencies } from "./dependencies";

type Outcome =
  | { readonly kind: "stop"; readonly error: BulkChangeError }
  | { readonly kind: "skip"; readonly reason: BulkSkipReasonDto };

/**
 * Un error que no depende del precio de cada producto (porcentaje fuera de rango, fechas) detiene todo;
 * uno que sí (el redondeo deja la oferta igual al precio, más del 90 %) solo omite ese producto.
 */
function classify(error: PromotionError | ProductError, discount: DiscountInput): Outcome {
  switch (error.code) {
    case "promotion.invalid_percent":
    case "promotion.invalid_period":
    case "promotion.already_ended":
      return { kind: "stop", error };
    case "promotion.invalid_price":
      return discount.kind === "final_price"
        ? { kind: "stop", error }
        : { kind: "skip", reason: { code: error.code } };
    case "promotion.not_a_discount":
      return { kind: "skip", reason: { code: error.code } };
    case "promotion.discount_too_large":
      return { kind: "skip", reason: { code: error.code, maxPercent: error.maxPercent } };
    case "product.invalid":
      return { kind: "skip", reason: { code: error.code } };
  }
}

/**
 * Descuento a varios productos a la vez (A13): toda una categoría (sin los ocultos) o una selección.
 * Reemplaza las ofertas que tengan. Los que se pueden cambiar se guardan juntos, en una sola escritura
 * (ADR-0020); los demás se informan con su motivo.
 */
export function makeApplyBulkDiscount({
  products,
  categories,
  clock,
  editor,
}: Omit<CatalogAdminDependencies, "newProductId" | "videoFileUrlPrefixes">) {
  return async function applyBulkDiscount(
    input: BulkDiscountInput,
  ): Promise<Result<BulkResultDto, BulkChangeError>> {
    const period = parsePeriod(input.period);
    if (!period.ok) return period;
    const targets = await resolveBulkTargets(
      input.target,
      { products, categories },
      { includeHidden: false },
    );
    if (!targets.ok) return targets;

    const today = businessDateOf(clock.now());
    const changed: Product[] = [];
    const skipped: BulkSkipDto[] = [...targets.value.missing];
    for (const product of targets.value.products) {
      const result = applyPromotion(product, input.discount, period.value, today);
      if (result.ok) {
        changed.push(result.value);
        continue;
      }
      const outcome = classify(result.error, input.discount);
      if (outcome.kind === "stop") return err(outcome.error);
      skipped.push({
        id: product.id,
        reference: product.reference,
        name: product.name,
        reason: outcome.reason,
      });
    }

    if (changed.length > 0) {
      const saved = await editor.save(changed);
      if (!saved.ok) return saved;
    }
    return ok({ changed: changed.length, skipped });
  };
}
