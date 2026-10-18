import { describe, expect, it } from "vitest";

import { fixedClock } from "@/shared/testing/fixed-clock";

import { cop } from "@/shared/kernel";

import { anOrderableProduct, ordersFake, tonerOnOffer } from "../../testing/builders";
import type { OrderableProduct } from "../../domain";
import type { OrderableProducts } from "../ports";

import { MAX_ITEMS_PER_ORDER, makePlaceWhatsAppOrder } from "./place-whatsapp-order";

function setup(catalog: readonly OrderableProduct[] = [anOrderableProduct(), tonerOnOffer]) {
  const orders = ordersFake(143);
  const products: OrderableProducts = {
    findForOrder: async (ids) => catalog.filter((product) => ids.includes(product.productId)),
  };
  const placeWhatsAppOrder = makePlaceWhatsAppOrder({
    orders,
    products,
    chat: { conversationLink: (message) => `https://chat.test/${message.length}` },
    clock: fixedClock("2026-10-16T15:00:00Z"),
    storeName: "Jorge H. Restrepo",
  });
  return { orders, placeWhatsAppOrder };
}

describe("placeWhatsAppOrder", () => {
  it("registra el pedido como pendiente (A8) y devuelve el mensaje y el enlace (C5, C6)", async () => {
    const { orders, placeWhatsAppOrder } = setup();
    const result = await placeWhatsAppOrder([
      { productId: "tn-401", quantity: 2 },
      { productId: "mf-4501-cn", quantity: 1 },
    ]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.orderNumber).toBe("P-000143");
    expect(result.value.total).toBe(10_891_400);
    expect(result.value.message).toContain("quiero hacer el pedido P-000143");
    expect(result.value.chatLink).toBe(`https://chat.test/${result.value.message.length}`);
    expect(orders.list()).toMatchObject([
      { number: "P-000143", status: "pending", channel: "whatsapp" },
    ]);
  });

  it("usa el precio del catálogo, nunca uno que venga del navegador", async () => {
    const { orders, placeWhatsAppOrder } = setup();
    await placeWhatsAppOrder([{ productId: "tn-401", quantity: 1, unitPrice: 1 } as never]);
    expect(orders.list()[0]?.lines[0]?.unitPrice).toBe(245_700);
  });

  it("une líneas repetidas del mismo producto", async () => {
    const { orders, placeWhatsAppOrder } = setup();
    await placeWhatsAppOrder([
      { productId: "tn-401", quantity: 1 },
      { productId: "tn-401", quantity: 2 },
    ]);
    expect(orders.list()[0]?.lines.map((line) => line.quantity)).toEqual([3]);
  });

  it("rechaza pedidos vacíos o demasiado grandes", async () => {
    const { placeWhatsAppOrder } = setup();
    expect(await placeWhatsAppOrder([])).toEqual({ ok: false, error: { code: "order.empty" } });
    const tooMany = Array.from({ length: MAX_ITEMS_PER_ORDER + 1 }, (_, index) => ({
      productId: `p${index}`,
      quantity: 1,
    }));
    expect(await placeWhatsAppOrder(tooMany)).toEqual({
      ok: false,
      error: { code: "order.too_many_items", max: MAX_ITEMS_PER_ORDER },
    });
  });

  it("informa todos los productos que no existen", async () => {
    const { placeWhatsAppOrder } = setup();
    expect(
      await placeWhatsAppOrder([
        { productId: "x", quantity: 1 },
        { productId: "tn-401", quantity: 1 },
        { productId: "y", quantity: 1 },
      ]),
    ).toEqual({ ok: false, error: { code: "order.products_not_found", productIds: ["x", "y"] } });
  });

  it("no registra nada si un producto está agotado o la cantidad no es válida", async () => {
    const { orders, placeWhatsAppOrder } = setup([
      anOrderableProduct({ isAvailable: false }),
      tonerOnOffer,
    ]);
    expect(await placeWhatsAppOrder([{ productId: "mf-4501-cn", quantity: 1 }])).toEqual({
      ok: false,
      error: { code: "order_line.product_unavailable", productId: "mf-4501-cn" },
    });
    expect(await placeWhatsAppOrder([{ productId: "tn-401", quantity: 100 }])).toEqual({
      ok: false,
      error: { code: "order_line.invalid_quantity", productId: "tn-401", max: 99 },
    });
    expect(orders.list()).toEqual([]);
  });

  it("guarda la hora del reloj del servidor", async () => {
    const { orders, placeWhatsAppOrder } = setup();
    await placeWhatsAppOrder([{ productId: "tn-401", quantity: 1 }]);
    expect(orders.list()[0]?.placedAt).toBe("2026-10-16T15:00:00.000Z");
  });

  it("acepta exactamente el máximo de productos distintos", async () => {
    const catalog = Array.from({ length: MAX_ITEMS_PER_ORDER }, (_, index) =>
      anOrderableProduct({
        productId: `p${index}`,
        unitPrice: cop(1_000),
        regularUnitPrice: cop(1_000),
      }),
    );
    const { placeWhatsAppOrder } = setup(catalog);
    const result = await placeWhatsAppOrder(
      catalog.map((product) => ({ productId: product.productId, quantity: 1 })),
    );
    expect(result.ok).toBe(true);
  });

  it("una pieza única repetida en dos líneas no se puede pedir dos veces (C15)", async () => {
    const { placeWhatsAppOrder } = setup();
    expect(
      await placeWhatsAppOrder([
        { productId: "mf-4501-cn", quantity: 1 },
        { productId: "mf-4501-cn", quantity: 1 },
      ]),
    ).toEqual({
      ok: false,
      error: { code: "order_line.invalid_quantity", productId: "mf-4501-cn", max: 1 },
    });
  });

  it.each([0, -1, 1.5, Number.NaN])(
    "rechaza la cantidad %s antes de unir líneas",
    async (quantity) => {
      const { orders, placeWhatsAppOrder } = setup();
      const result = await placeWhatsAppOrder([
        { productId: "tn-401", quantity: 2 },
        { productId: "tn-401", quantity },
      ]);
      expect(result).toEqual({
        ok: false,
        error: { code: "order.invalid_item", productId: "tn-401" },
      });
      expect(orders.list()).toEqual([]);
    },
  );
});
