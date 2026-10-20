import {
  businessDateOf,
  calendarDate,
  type Clock,
  cop,
  ok,
  parseCop,
  type Result,
} from "@/shared/kernel";

import { createPromotion, type DiscountInput, discountPercentOf } from "../../domain";
import type { PromotionPreviewDto } from "../admin-dto";
import type { PromotionPeriodInput, PromotionPreviewError } from "../admin-input";

import { parsePeriod } from "./admin-shared";

/**
 * Precio que dejará una oferta antes de guardarla (A10). Usa `createPromotion`, la misma función que
 * guarda (ADR-0014 punto 3): lo que se ve es exactamente lo que se cobra. Es pura para que el panel la
 * calcule en el navegador mientras se escribe; `today` (`AAAA-MM-DD`) llega del servidor.
 */
export function previewPromotion(
  regularPrice: number,
  discount: DiscountInput,
  period: PromotionPeriodInput,
  today: string,
): Result<PromotionPreviewDto, PromotionPreviewError> {
  const parsedPeriod = parsePeriod(period);
  if (!parsedPeriod.ok) return parsedPeriod;
  // Sin un precio normal válido no hay descuento posible: la oferta lo dice con su propio error.
  const parsedRegular = parseCop(regularPrice);
  const regular = parsedRegular.ok ? parsedRegular.value : cop(0);
  const promotion = createPromotion(regular, discount, parsedPeriod.value, calendarDate(today));
  if (!promotion.ok) return promotion;
  const { price } = promotion.value;
  return ok({
    price,
    regularPrice: regular,
    savings: regular - price,
    discountPercent: discountPercentOf(regular, price),
  });
}

/** La misma vista previa en el servidor, con "hoy" del reloj. */
export function makePreviewPromotion({ clock }: { readonly clock: Clock }) {
  return (regularPrice: number, discount: DiscountInput, period: PromotionPeriodInput) =>
    previewPromotion(regularPrice, discount, period, businessDateOf(clock.now()));
}
