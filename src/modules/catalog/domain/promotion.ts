import {
  type CalendarDate,
  type Cop,
  cop,
  err,
  isDateWithin,
  ok,
  parseCop,
  type Result,
} from "@/shared/kernel";

/**
 * Precio de oferta con vigencia (requisitos C17, C18 y A10).
 *
 * Se guarda el precio final, no el porcentaje: así lo define el modelo de datos
 * (`precio_promo_cop`) y el precio del pedido queda igual al que vio el cliente.
 * La oferta termina al final de `endsOn` en hora de Colombia; no hace falta ningún
 * proceso que la apague, porque el precio vigente se calcula con la fecha de hoy.
 */
export interface Promotion {
  readonly price: Cop;
  readonly startsOn: CalendarDate | null;
  readonly endsOn: CalendarDate;
}

export type DiscountInput =
  | { readonly kind: "percentage"; readonly percent: number }
  | { readonly kind: "final_price"; readonly price: number };

export interface PromotionPeriod {
  readonly startsOn: CalendarDate | null;
  readonly endsOn: CalendarDate;
}

export type PromotionError =
  | { readonly code: "promotion.invalid_percent"; readonly min: number; readonly max: number }
  | { readonly code: "promotion.invalid_price" }
  | { readonly code: "promotion.not_a_discount" }
  | { readonly code: "promotion.discount_too_large"; readonly maxPercent: number }
  | { readonly code: "promotion.invalid_period" }
  | { readonly code: "promotion.already_ended" };

/** Errores de una promoción ya guardada (sin el de "ya venció", que solo aplica al crearla). */
export type PromotionInvariantError = Exclude<
  PromotionError,
  { readonly code: "promotion.already_ended" }
>;

export const MIN_DISCOUNT_PERCENT = 1;
/** Tope de descuento: protege de errores de digitación como un precio final de $ 1. */
export const MAX_DISCOUNT_PERCENT = 90;
/** Los precios con descuento por porcentaje se redondean a la centena más cercana. */
export const PROMOTION_ROUNDING_STEP = 100;

/**
 * Invariantes de toda promoción guardada, venga del panel, de la base de datos o de la semilla.
 * No revisa si ya venció: guardar una oferta vencida es válido (simplemente no aplica).
 */
export function validatePromotion(
  regularPrice: Cop,
  promotion: Promotion,
): Result<Promotion, PromotionInvariantError> {
  if (!Number.isSafeInteger(promotion.price) || promotion.price <= 0) {
    return err({ code: "promotion.invalid_price" });
  }
  if (promotion.price >= regularPrice) return err({ code: "promotion.not_a_discount" });
  if (promotion.price * 100 < regularPrice * (100 - MAX_DISCOUNT_PERCENT)) {
    return err({ code: "promotion.discount_too_large", maxPercent: MAX_DISCOUNT_PERCENT });
  }
  if (promotion.startsOn !== null && promotion.startsOn > promotion.endsOn) {
    return err({ code: "promotion.invalid_period" });
  }
  return ok(promotion);
}

function discountedPrice(regularPrice: Cop, discount: DiscountInput): Result<Cop, PromotionError> {
  if (discount.kind === "final_price") {
    const price = parseCop(discount.price);
    return price.ok && price.value > 0 ? ok(price.value) : err({ code: "promotion.invalid_price" });
  }
  const { percent } = discount;
  if (
    !Number.isInteger(percent) ||
    percent < MIN_DISCOUNT_PERCENT ||
    percent > MAX_DISCOUNT_PERCENT
  ) {
    return err({
      code: "promotion.invalid_percent",
      min: MIN_DISCOUNT_PERCENT,
      max: MAX_DISCOUNT_PERCENT,
    });
  }
  // Aritmética entera: evita que la coma flotante redondee mal los casos de media centena.
  const step = PROMOTION_ROUNDING_STEP;
  return ok(cop(Math.round((regularPrice * (100 - percent)) / (100 * step)) * step));
}

/** Crea una promoción nueva desde el panel (requisito A10): por porcentaje o por precio final. */
export function createPromotion(
  regularPrice: Cop,
  discount: DiscountInput,
  period: PromotionPeriod,
  today: CalendarDate,
): Result<Promotion, PromotionError> {
  const price = discountedPrice(regularPrice, discount);
  if (!price.ok) return price;
  const promotion = validatePromotion(regularPrice, { price: price.value, ...period });
  if (!promotion.ok) return promotion;
  if (period.endsOn < today) return err({ code: "promotion.already_ended" });
  return promotion;
}

export const isPromotionActive = (promotion: Promotion, today: CalendarDate): boolean =>
  isDateWithin(today, promotion.startsOn, promotion.endsOn);
