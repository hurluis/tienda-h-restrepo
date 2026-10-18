import { beforeEach, describe, expect, it, vi } from "vitest";

const jar = new Map<string, string>();
const set = vi.fn((name: string, value: string) => jar.set(name, value));
const del = vi.fn((name: string) => jar.delete(name));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set,
    delete: del,
  }),
}));
const connection = vi.fn(async () => undefined);
vi.mock("next/server", () => ({ connection }));
vi.mock("@/shared/infrastructure/env", () => ({
  serverEnv: () => ({ NEXT_PUBLIC_SITE_URL: "https://tienda.test" }),
}));
const viewCart = vi.fn();
const getProductsByIds = vi.fn();
vi.mock("./container", () => ({
  container: () => ({ ordering: { viewCart }, catalog: { getProductsByIds } }),
}));

const { CART_COOKIE, getCartProducts, getCartView, parseCart, readCartUnits, writeCart } =
  await import("./cart");

describe("carrito en cookie (ADR-0017)", () => {
  beforeEach(() => jar.clear());

  it("descarta una cookie dañada o manipulada en lugar de fallar", () => {
    expect(parseCart(undefined)).toEqual([]);
    expect(parseCart("no es json")).toEqual([]);
    expect(parseCart(JSON.stringify([{ productId: "x", quantity: 0 }]))).toEqual([]);
    expect(parseCart(JSON.stringify([{ productId: "x", quantity: 100 }]))).toEqual([]);
    expect(parseCart(JSON.stringify([{ productId: "", quantity: 1 }]))).toEqual([]);
    expect(parseCart(JSON.stringify([{ productId: "x", quantity: 2 }]))).toEqual([
      { productId: "x", quantity: 2 },
    ]);
  });

  it("une los productos repetidos en una línea, sin pasar del tope por línea", () => {
    const cookie = JSON.stringify([
      { productId: "toner", quantity: 60 },
      { productId: "mf-sm", quantity: 1 },
      { productId: "toner", quantity: 60 },
    ]);
    expect(parseCart(cookie)).toEqual([
      { productId: "toner", quantity: 99 },
      { productId: "mf-sm", quantity: 1 },
    ]);
  });

  it("guarda la cookie solo en el servidor, segura en https, y la borra si queda vacío", async () => {
    await writeCart([{ productId: "toner", quantity: 2 }]);
    expect(set).toHaveBeenCalledWith(
      CART_COOKIE,
      '[{"productId":"toner","quantity":2}]',
      expect.objectContaining({ httpOnly: true, secure: true, sameSite: "lax" }),
    );
    expect(await readCartUnits()).toBe(2);
    await writeCart([]);
    expect(del).toHaveBeenCalledWith(CART_COOKIE);
  });

  it("lee el carrito sin caché y espera una petición real antes de calcular precios", async () => {
    jar.set(CART_COOKIE, JSON.stringify([{ productId: "toner", quantity: 2 }]));
    const view = { lines: [], orderItems: [], total: 0 };
    viewCart.mockResolvedValue(view);
    getProductsByIds.mockResolvedValue([]);
    expect(await getCartView()).toBe(view);
    expect(viewCart).toHaveBeenCalledWith([{ productId: "toner", quantity: 2 }]);
    await getCartProducts(["toner"]);
    expect(getProductsByIds).toHaveBeenCalledWith(["toner"]);
    expect(connection).toHaveBeenCalledTimes(2);
  });
});
