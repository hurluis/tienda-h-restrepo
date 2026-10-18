import { describe, expect, it } from "vitest";

import { orderErrorMessage } from "./order-error-message";

describe("orderErrorMessage", () => {
  it("explica cada error en lenguaje del cliente", () => {
    expect(orderErrorMessage({ code: "order.empty" })).toMatch(/vacío/);
    expect(orderErrorMessage({ code: "order.too_many_items", max: 30 })).toMatch(/30/);
    expect(orderErrorMessage({ code: "order.invalid_item", productId: "x" })).toMatch(/cantidad/);
    expect(orderErrorMessage({ code: "order.products_not_found", productIds: ["x"] })).toMatch(
      /Recarga/,
    );
    expect(orderErrorMessage({ code: "order_line.product_unavailable", productId: "x" })).toMatch(
      /agotó/,
    );
    expect(
      orderErrorMessage({ code: "order_line.invalid_quantity", productId: "x", max: 1 }),
    ).toMatch(/pieza única/);
    expect(
      orderErrorMessage({ code: "order_line.invalid_quantity", productId: "x", max: 99 }),
    ).toMatch(/1 y 99/);
  });
});
