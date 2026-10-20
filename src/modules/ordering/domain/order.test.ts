import { describe, expect, it } from "vitest";

import { aLine, anOrderableProduct, tonerOnOffer } from "../testing/builders";

import { placeOrder } from "./order";
import { createOrderLine, isOnOffer, lineSubtotal } from "./order-line";

describe("línea de pedido", () => {
  it("copia el precio vigente del producto", () => {
    const line = aLine(tonerOnOffer, 2);
    expect(line).toMatchObject({ unitPrice: 245_700, regularUnitPrice: 289_000, quantity: 2 });
    expect(lineSubtotal(line)).toBe(491_400);
    expect(isOnOffer(line)).toBe(true);
    expect(isOnOffer(aLine())).toBe(false);
  });

  it("no permite pedir productos agotados", () => {
    expect(createOrderLine(anOrderableProduct({ isAvailable: false }), 1)).toEqual({
      ok: false,
      error: { code: "order_line.product_unavailable", productId: "mf-4501-cn" },
    });
  });

  it.each([0, 2, 1.5])("una pieza única no admite cantidad %s (requisito C15)", (quantity) => {
    expect(createOrderLine(anOrderableProduct(), quantity)).toEqual({
      ok: false,
      error: { code: "order_line.invalid_quantity", productId: "mf-4501-cn", max: 1 },
    });
  });
});

describe("placeOrder", () => {
  it("arma el pedido con sus líneas y el total", () => {
    const lines = [aLine(), aLine(tonerOnOffer, 2)];
    expect(placeOrder(lines)).toEqual({ ok: true, value: { lines, total: 10_891_400 } });
  });

  it("no arma pedidos vacíos ni con productos repetidos", () => {
    expect(placeOrder([])).toEqual({ ok: false, error: { code: "order.empty" } });
    expect(placeOrder([aLine(), aLine()])).toEqual({
      ok: false,
      error: { code: "order.duplicate_product", productId: "mf-4501-cn" },
    });
  });
});
