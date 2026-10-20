import { describe, expect, it } from "vitest";

import { makeGetOrderableProducts } from "@/modules/catalog";
import { createInMemoryProductRepository } from "@/modules/catalog/infrastructure";
import { aProduct } from "@/modules/catalog/testing/product-builder";
import { makePlaceWhatsAppOrder } from "@/modules/ordering";
import {
  createCatalogOrderableProducts,
  createWhatsAppChat,
} from "@/modules/ordering/infrastructure";
import { calendarDate, cop } from "@/shared/kernel";
import { fixedClock } from "@/shared/testing/fixed-clock";

/**
 * Integración catálogo → pedidos con piezas reales (sin Next.js), conectadas como en `container.ts`.
 * Protege la regla que mueve dinero: el precio cobrado cambia exactamente a medianoche en Bogotá.
 */
function shop(instant: string) {
  const clock = fixedClock(instant);
  const toner = aProduct({
    price: cop(289_000),
    promotion: { price: cop(245_700), startsOn: null, endsOn: calendarDate("2026-10-31") },
  });
  const placeWhatsAppOrder = makePlaceWhatsAppOrder({
    products: createCatalogOrderableProducts({
      getOrderableProducts: makeGetOrderableProducts({
        products: createInMemoryProductRepository([toner]),
        clock,
      }),
      productUrl: (slug) => `https://tienda.test/producto/${slug}`,
    }),
    chat: createWhatsAppChat(""),
    storeName: "Tienda",
  });
  return { placeWhatsAppOrder, productId: toner.id };
}

describe("flujo de pedido con piezas reales", () => {
  it("a las 23:59:59 del último día cobra la oferta y a las 00:00 el precio normal (C18, 2.5, 4.2)", async () => {
    const before = shop("2026-11-01T04:59:59Z");
    const first = await before.placeWhatsAppOrder([{ productId: before.productId, quantity: 2 }]);
    expect(first.ok && first.value.total).toBe(491_400);
    expect(first.ok && decodeURIComponent(first.value.chatLink)).toContain(
      "Precio: $ 245.700 c/u (oferta hasta el 31 de octubre",
    );

    const after = shop("2026-11-01T05:00:00Z");
    const second = await after.placeWhatsAppOrder([{ productId: after.productId, quantity: 2 }]);
    expect(second.ok && second.value.total).toBe(578_000);
    expect(second.ok && decodeURIComponent(second.value.chatLink)).not.toContain("oferta");
  });
});
