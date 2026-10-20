import { type CalendarDate, type Cop, cop } from "@/shared/kernel";

import type { Product } from "./product";
import { isPromotionActive } from "./promotion";

/**
 * Precio vigente de un producto en un día dado.
 *
 * Es la única fuente del precio que ve el cliente y del que se copia al pedido
 * (sección 2.5: "el sitio calcula el precio vigente en el servidor").
 */
export interface PriceQuote {
  /** Precio que se cobra hoy. */
  readonly amount: Cop;
  /** Precio normal, sin oferta. */
  readonly regularAmount: Cop;
  readonly onSale: boolean;
  readonly savings: Cop;
  /** Porcentaje de ahorro redondeado, entre 1 y 99 cuando hay oferta. */
  readonly discountPercent: number;
  /** Último día de la oferta, si hay una vigente. */
  readonly offerEndsOn: CalendarDate | null;
}

/**
 * Porcentaje de ahorro que se muestra (tienda y vista previa del panel): redondeado, nunca 0 % cuando sí
 * hay ahorro y nunca 100 %.
 */
export const discountPercentOf = (regularPrice: Cop, price: Cop): number =>
  Math.min(99, Math.max(1, Math.round(((regularPrice - price) * 100) / regularPrice)));

export function quotePrice(product: Product, today: CalendarDate): PriceQuote {
  const { promotion, price } = product;
  if (promotion === null || !isPromotionActive(promotion, today) || promotion.price >= price) {
    return {
      amount: price,
      regularAmount: price,
      onSale: false,
      savings: cop(0),
      discountPercent: 0,
      offerEndsOn: null,
    };
  }
  return {
    amount: promotion.price,
    regularAmount: price,
    onSale: true,
    savings: cop(price - promotion.price),
    discountPercent: discountPercentOf(price, promotion.price),
    offerEndsOn: promotion.endsOn,
  };
}
