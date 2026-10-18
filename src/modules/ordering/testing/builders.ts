import { calendarDate, cop, unwrap } from "@/shared/kernel";

import type { OrderRepository } from "../application/ports";
import {
  createOrderLine,
  type Order,
  type OrderableProduct,
  type OrderLine,
  orderNumberFromSequence,
} from "../domain";

export function anOrderableProduct(overrides: Partial<OrderableProduct> = {}): OrderableProduct {
  return {
    productId: "mf-4501-cn",
    reference: "MF-4501-CN",
    name: "Multifuncional láser B/N 45 ppm A3",
    conditionLabel: "Como nuevo",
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

/** Repositorio de pedidos para pruebas de casos de uso. Cumple el mismo contrato que los adaptadores. */
export function ordersFake(firstSequence = 1) {
  let sequence = firstSequence - 1;
  const saved = new Map<string, Order>();
  const repository: OrderRepository & { list(): readonly Order[] } = {
    nextNumber: async () => orderNumberFromSequence(++sequence),
    save: async (order) => {
      saved.set(order.number, order);
    },
    findByNumber: async (number) => saved.get(number) ?? null,
    /** Inspección para las pruebas: del más reciente al más antiguo. */
    list: () => [...saved.values()].reverse(),
  };
  return repository;
}
