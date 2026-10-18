import { describe, expect, it } from "vitest";

import { cartErrorMessage } from "./cart-error-message";

describe("cartErrorMessage", () => {
  it.each([
    [{ code: "cart.unique_piece_already_added" as const }, /pieza única/],
    [{ code: "cart.full" as const, max: 30 }, /hasta 30 productos/],
    [{ code: "cart.product_unavailable" as const }, /se agotó/],
    [{ code: "cart.product_not_found" as const }, /ya no está en la tienda/],
  ])("explica %j", (error, text) => {
    expect(cartErrorMessage(error)).toMatch(text);
  });
});
