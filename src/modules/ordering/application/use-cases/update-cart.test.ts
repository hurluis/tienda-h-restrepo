import { describe, expect, it } from "vitest";

import { cop } from "@/shared/kernel";

import { anOrderableProduct } from "../../testing/builders";
import type { OrderableProducts } from "../ports";

import { makeAddToCart, makeChangeCartQuantity, makeRemoveFromCart } from "./update-cart";
import { makeViewCart } from "./view-cart";

const usedCopier = anOrderableProduct({
  productId: "mf-sm",
  name: "Multifuncional",
  maxQuantity: 1,
});
const toner = anOrderableProduct({
  productId: "toner",
  name: "Tóner",
  maxQuantity: 99,
  unitPrice: cop(100),
});
const soldOut = anOrderableProduct({ productId: "agotado", isAvailable: false });
const products: OrderableProducts = {
  findForOrder: async (ids) =>
    [usedCopier, toner, soldOut].filter((p) => ids.includes(p.productId)),
};
/** Cookie editada: una línea retirada del catálogo y 5 unidades de una pieza única. */
const tampered = [
  { productId: "retirado", quantity: 2 },
  { productId: "mf-sm", quantity: 5 },
];

describe("carrito con datos del catálogo", () => {
  it("agrega con el máximo y la disponibilidad del catálogo", async () => {
    const add = makeAddToCart({ products });
    expect(await add([], "toner", 3)).toEqual({
      ok: true,
      value: [{ productId: "toner", quantity: 3 }],
    });
    expect(await add([{ productId: "mf-sm", quantity: 1 }], "mf-sm", 1)).toEqual({
      ok: false,
      error: { code: "cart.unique_piece_already_added" },
    });
    expect(await add([], "no-existe", 1)).toEqual({
      ok: false,
      error: { code: "cart.product_not_found" },
    });
  });

  it("al agregar depura las líneas fantasma: no ocupan cupo (C15)", async () => {
    const add = makeAddToCart({ products });
    expect(await add(tampered, "toner", 1)).toEqual({
      ok: true,
      value: [
        { productId: "mf-sm", quantity: 1 },
        { productId: "toner", quantity: 1 },
      ],
    });
  });

  it("cambia unidades dentro del máximo y saca productos que ya no existen", async () => {
    const change = makeChangeCartQuantity({ products });
    const cart = [
      { productId: "toner", quantity: 1 },
      { productId: "retirado", quantity: 2 },
    ];
    expect(await change(cart, "toner", 150)).toEqual([{ productId: "toner", quantity: 99 }]);
    expect(await change(cart, "retirado", 3)).toEqual([{ productId: "toner", quantity: 1 }]);
  });

  it("quita un producto y depura el resto", async () => {
    const remove = makeRemoveFromCart({ products });
    expect(await remove([...tampered, { productId: "toner", quantity: 2 }], "toner")).toEqual([
      { productId: "mf-sm", quantity: 1 },
    ]);
  });

  it("la vista del carrito ajusta cantidades y deja los agotados fuera del pedido", async () => {
    const view = await makeViewCart({ products })([
      ...tampered,
      { productId: "toner", quantity: 2 },
      { productId: "agotado", quantity: 1 },
    ]);
    expect(view.lines.map((line) => [line.productId, line.quantity])).toEqual([
      ["mf-sm", 1],
      ["toner", 2],
      ["agotado", 1],
    ]);
    expect(view.orderItems).toEqual([
      { productId: "mf-sm", quantity: 1 },
      { productId: "toner", quantity: 2 },
    ]);
    expect(view.total).toBe(10_400_200);
  });
});
