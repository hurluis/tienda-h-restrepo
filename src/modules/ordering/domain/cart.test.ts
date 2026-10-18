import { describe, expect, it } from "vitest";

import { cop, unwrap } from "@/shared/kernel";

import { anOrderableProduct } from "../testing/builders";

import {
  addToCart,
  type Cart,
  cartUnits,
  changeCartQuantity,
  keepOrderable,
  MAX_CART_LINES,
  priceCart,
  removeFromCart,
} from "./cart";

const toner = { productId: "toner", isAvailable: true, maxQuantity: 99 };
const usedCopier = { productId: "mf-sm", isAvailable: true, maxQuantity: 1 };

describe("carrito (requisito C7)", () => {
  it("agrega un producto nuevo y suma unidades si ya estaba, sin pasar del máximo", () => {
    const once = unwrap(addToCart([], toner, 2));
    expect(once).toEqual([{ productId: "toner", quantity: 2 }]);
    expect(unwrap(addToCart(once, toner, 3))).toEqual([{ productId: "toner", quantity: 5 }]);
    expect(unwrap(addToCart(once, toner, 500))).toEqual([{ productId: "toner", quantity: 99 }]);
  });

  it("una pieza única entra una sola vez y con una unidad", () => {
    const cart = unwrap(addToCart([], usedCopier, 4));
    expect(cart).toEqual([{ productId: "mf-sm", quantity: 1 }]);
    expect(addToCart(cart, usedCopier, 1)).toEqual({
      ok: false,
      error: { code: "cart.unique_piece_already_added" },
    });
  });

  it("no agrega productos agotados", () => {
    expect(addToCart([], { ...toner, isAvailable: false }, 1)).toEqual({
      ok: false,
      error: { code: "cart.product_unavailable" },
    });
  });

  it(`admite hasta ${MAX_CART_LINES} productos distintos`, () => {
    const full: Cart = Array.from({ length: MAX_CART_LINES }, (_, index) => ({
      productId: `p${index}`,
      quantity: 1,
    }));
    expect(addToCart(full, toner, 1)).toEqual({
      ok: false,
      error: { code: "cart.full", max: MAX_CART_LINES },
    });
    // Sumar unidades a uno que ya está sí se permite.
    const withToner = [...full.slice(1), { productId: "toner", quantity: 1 }];
    expect(addToCart(withToner, toner, 1).ok).toBe(true);
  });

  it("cambia unidades entre 1 y el máximo, y quita líneas", () => {
    const cart: Cart = [
      { productId: "toner", quantity: 2 },
      { productId: "mf-sm", quantity: 1 },
    ];
    expect(changeCartQuantity(cart, toner, 0)[0]).toEqual({ productId: "toner", quantity: 1 });
    expect(changeCartQuantity(cart, toner, 7.8)[0]).toEqual({ productId: "toner", quantity: 7 });
    expect(changeCartQuantity(cart, toner, Number.NaN)[0]?.quantity).toBe(1);
    expect(changeCartQuantity(cart, usedCopier, 3)[1]).toEqual({ productId: "mf-sm", quantity: 1 });
    expect(removeFromCart(cart, "toner")).toEqual([{ productId: "mf-sm", quantity: 1 }]);
    expect(cartUnits(cart)).toBe(3);
  });
});

describe("carrito con el catálogo vigente (cookie editable)", () => {
  const tonerOnSale = anOrderableProduct({
    productId: "toner",
    maxQuantity: 99,
    unitPrice: cop(245_700),
  });
  const uniquePiece = anOrderableProduct({ productId: "mf-cn", unitPrice: cop(10_400_000) });
  const soldOut = anOrderableProduct({ productId: "mf-sm", isAvailable: false });
  const cart: Cart = [
    { productId: "retirado", quantity: 3 },
    { productId: "mf-cn", quantity: 5 },
    { productId: "toner", quantity: 2 },
    { productId: "mf-sm", quantity: 1 },
  ];

  it("al guardar descarta lo que el catálogo ya no muestra y ajusta cada cantidad a su máximo", () => {
    expect(keepOrderable(cart, [tonerOnSale, uniquePiece, soldOut])).toEqual([
      { productId: "mf-cn", quantity: 1 },
      { productId: "toner", quantity: 2 },
      { productId: "mf-sm", quantity: 1 },
    ]);
  });

  it("muestra los agotados, pero el pedido y el total solo cuentan lo disponible (C15)", () => {
    const view = priceCart(cart, [tonerOnSale, uniquePiece, soldOut]);
    expect(view.lines.map((line) => [line.productId, line.quantity, line.subtotal])).toEqual([
      ["mf-cn", 1, 10_400_000],
      ["toner", 2, 491_400],
      ["mf-sm", 1, 10_400_000],
    ]);
    expect(view.lines.find((line) => line.productId === "mf-sm")?.isAvailable).toBe(false);
    expect(view.orderItems).toEqual([
      { productId: "mf-cn", quantity: 1 },
      { productId: "toner", quantity: 2 },
    ]);
    expect(view.total).toBe(10_891_400);
  });

  it("un carrito vacío o sin nada disponible no tiene qué pedir", () => {
    expect(priceCart([], [])).toEqual({ lines: [], orderItems: [], total: 0 });
    const onlySoldOut = priceCart([{ productId: "mf-sm", quantity: 1 }], [soldOut]);
    expect(onlySoldOut.orderItems).toEqual([]);
    expect(onlySoldOut.total).toBe(0);
  });
});
