import { beforeEach, describe, expect, it, vi } from "vitest";

import { CURRENT_LEGAL_VERSIONS, legalConsentValue } from "@/shared/ui/legal-consent-cookie";

let consent: string | undefined;
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => (consent === undefined ? undefined : { value: consent }) }),
}));

beforeEach(() => {
  consent = decodeURIComponent(legalConsentValue(CURRENT_LEGAL_VERSIONS));
});

const addToCart = vi.fn();
const changeCartQuantity = vi.fn();
const removeFromCart = vi.fn();
const placeWhatsAppOrder = vi.fn();
vi.mock("../container", () => ({
  container: () => ({
    ordering: { addToCart, changeCartQuantity, removeFromCart, placeWhatsAppOrder },
  }),
}));
const readCart = vi.fn();
const writeCart = vi.fn();
const getCartView = vi.fn();
vi.mock("../cart", () => ({ readCart, writeCart, getCartView }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
}));

const { addToCartAction, changeCartQuantityAction, removeFromCartAction, sendCartOrderAction } =
  await import("./cart-actions");

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};
const idle = { status: "idle" as const, message: "" };
const INVALID_QUANTITIES = ["0", "100", "1.5", "abc", "", "-1"];
const INVALID_PRODUCTS = ["", " ", "x".repeat(65)];

describe("acciones del carrito (frontera de confianza con el navegador)", () => {
  beforeEach(() => {
    readCart.mockResolvedValue([{ productId: "toner", quantity: 1 }]);
  });

  it.each([
    undefined,
    "dañada",
    JSON.stringify({ terminos: "2020-01-01", privacidad: CURRENT_LEGAL_VERSIONS.privacy }),
    JSON.stringify({ terminos: CURRENT_LEGAL_VERSIONS.terms, privacidad: "2020-01-01" }),
  ])("sin aceptación vigente (%j) no arma ni redirige el pedido", async (value) => {
    consent = value;
    expect(await sendCartOrderAction({ error: null })).toEqual({
      error:
        "Para enviar tu pedido, acepta los Términos y condiciones y la Política de privacidad.",
    });
    expect(placeWhatsAppOrder).not.toHaveBeenCalled();
    expect(getCartView).not.toHaveBeenCalled();
  });

  it("agrega con los datos validados y guarda el carrito", async () => {
    addToCart.mockResolvedValue({ ok: true, value: [{ productId: "toner", quantity: 3 }] });
    expect(await addToCartAction(idle, form({ productId: " toner ", quantity: "2" }))).toEqual({
      status: "added",
      message: "Agregado al carrito",
    });
    expect(addToCart).toHaveBeenCalledWith([{ productId: "toner", quantity: 1 }], "toner", 2);
    expect(writeCart).toHaveBeenCalledWith([{ productId: "toner", quantity: 3 }]);
  });

  it("no depende del estado que mande el navegador (un estado nulo no rompe la acción)", async () => {
    addToCart.mockResolvedValue({ ok: true, value: [{ productId: "toner", quantity: 2 }] });
    const state = await addToCartAction(null as never, form({ productId: "toner" }));
    expect(state.status).toBe("added");
    expect(addToCart).toHaveBeenCalledWith(expect.anything(), "toner", 1);
  });

  it.each(INVALID_QUANTITIES)(
    "al agregar rechaza la cantidad %j sin tocar el carrito",
    async (q) => {
      const state = await addToCartAction(idle, form({ productId: "toner", quantity: q }));
      expect(state).toMatchObject({ status: "error", message: expect.stringMatching(/Recarga/) });
      expect(addToCart).not.toHaveBeenCalled();
      expect(writeCart).not.toHaveBeenCalled();
    },
  );

  it.each(INVALID_PRODUCTS)("al agregar rechaza el producto %j", async (productId) => {
    const state = await addToCartAction(idle, form({ productId, quantity: "1" }));
    expect(state.status).toBe("error");
    expect(addToCart).not.toHaveBeenCalled();
  });

  it("explica los errores del carrito y no guarda nada", async () => {
    addToCart.mockResolvedValue({ ok: false, error: { code: "cart.unique_piece_already_added" } });
    const repeated = await addToCartAction(idle, form({ productId: "mf-sm" }));
    expect(repeated).toMatchObject({
      status: "error",
      message: expect.stringMatching(/pieza única/),
    });
    expect(writeCart).not.toHaveBeenCalled();
  });

  it("cambia cantidades y quita productos con el caso de uso", async () => {
    changeCartQuantity.mockResolvedValue([{ productId: "toner", quantity: 4 }]);
    await changeCartQuantityAction(form({ productId: "toner", quantity: "4" }));
    expect(changeCartQuantity).toHaveBeenCalledWith(
      [{ productId: "toner", quantity: 1 }],
      "toner",
      4,
    );
    expect(writeCart).toHaveBeenLastCalledWith([{ productId: "toner", quantity: 4 }]);
    removeFromCart.mockResolvedValue([]);
    await removeFromCartAction(form({ productId: " toner " }));
    expect(removeFromCart).toHaveBeenCalledWith([{ productId: "toner", quantity: 1 }], "toner");
    expect(writeCart).toHaveBeenLastCalledWith([]);
  });

  it.each(INVALID_QUANTITIES)("ignora el cambio a la cantidad %j", async (quantity) => {
    await changeCartQuantityAction(form({ productId: "toner", quantity }));
    expect(changeCartQuantity).not.toHaveBeenCalled();
    expect(writeCart).not.toHaveBeenCalled();
  });

  it.each(INVALID_PRODUCTS)("ignora cambiar o quitar el producto %j", async (productId) => {
    await changeCartQuantityAction(form({ productId, quantity: "2" }));
    await removeFromCartAction(form({ productId }));
    expect(changeCartQuantity).not.toHaveBeenCalled();
    expect(removeFromCart).not.toHaveBeenCalled();
    expect(writeCart).not.toHaveBeenCalled();
  });

  it("envía lo que la vista del carrito deja pedir y abre WhatsApp", async () => {
    getCartView.mockResolvedValue({
      lines: [],
      orderItems: [{ productId: "toner", quantity: 2 }],
      total: 200,
    });
    placeWhatsAppOrder.mockResolvedValue({
      ok: true,
      value: { chatLink: "https://wa.me/?text=x" },
    });
    await expect(sendCartOrderAction({ error: null })).rejects.toThrow("REDIRECT:https://wa.me");
    expect(placeWhatsAppOrder).toHaveBeenCalledWith([{ productId: "toner", quantity: 2 }]);
  });

  it("no arma pedidos sin nada disponible y explica los errores del pedido", async () => {
    getCartView.mockResolvedValue({ lines: [], orderItems: [], total: 0 });
    expect((await sendCartOrderAction({ error: null })).error).toMatch(/No hay productos/);
    expect(placeWhatsAppOrder).not.toHaveBeenCalled();
    getCartView.mockResolvedValue({
      lines: [],
      orderItems: [{ productId: "toner", quantity: 1 }],
      total: 100,
    });
    placeWhatsAppOrder.mockResolvedValue({ ok: false, error: { code: "order.empty" } });
    expect((await sendCartOrderAction(null as never)).error).toMatch(/vacío/);
  });
});
