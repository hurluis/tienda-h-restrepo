import { calendarDate, cop, unwrap } from "@/shared/kernel";

import { createOrderLine, type OrderableProduct, type OrderLine } from "../domain";

export function anOrderableProduct(overrides: Partial<OrderableProduct> = {}): OrderableProduct {
  return {
    productId: "mf-4501-cn",
    reference: "MF-4501-CN",
    name: "Multifuncional láser B/N 45 ppm A3",
    conditionLabel: "Reacondicionada",
    isAvailable: true,
    maxQuantity: 1,
    unitPrice: cop(10_400_000),
    regularUnitPrice: cop(10_400_000),
    offerEndsOn: null,
    financingAccepted: true,
    url: "https://tienda.test/producto/mf-4501-cn",
    ...overrides,
  };
}

export const tonerOnOffer = anOrderableProduct({
  productId: "tn-401",
  reference: "TN-401",
  name: "Tóner negro alto rendimiento",
  conditionLabel: "Nuevo",
  maxQuantity: 99,
  unitPrice: cop(245_700),
  regularUnitPrice: cop(289_000),
  offerEndsOn: calendarDate("2026-10-31"),
  financingAccepted: false,
  url: "https://tienda.test/producto/toner-tn-401",
});

export const aLine = (product: OrderableProduct = anOrderableProduct(), quantity = 1): OrderLine =>
  unwrap(createOrderLine(product, quantity));
