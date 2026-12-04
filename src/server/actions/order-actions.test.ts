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

const placeWhatsAppOrder = vi.fn();
vi.mock("../container", () => ({ container: () => ({ ordering: { placeWhatsAppOrder } }) }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
}));

const { orderProductAction } = await import("./order-actions");

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};

describe("orderProductAction (frontera de confianza con el navegador)", () => {
  beforeEach(() => placeWhatsAppOrder.mockReset());

  it.each([
    undefined,
    "dañada",
    JSON.stringify({ terminos: "2020-01-01", privacidad: CURRENT_LEGAL_VERSIONS.privacy }),
    JSON.stringify({ terminos: CURRENT_LEGAL_VERSIONS.terms, privacidad: "2020-01-01" }),
  ])("sin aceptación vigente (%j) no arma ni redirige el pedido", async (value) => {
    consent = value;
    expect(
      await orderProductAction({ error: null }, form({ productId: "toner", quantity: "2" })),
    ).toEqual({
      error:
        "Para enviar tu pedido, acepta los Términos y condiciones y la Política de privacidad.",
    });
    expect(placeWhatsAppOrder).not.toHaveBeenCalled();
  });

  it.each(["0", "100", "1.5", "abc", ""])(
    "rechaza la cantidad %j sin armar el pedido",
    async (quantity) => {
      const state = await orderProductAction(
        { error: null },
        form({ productId: "tn-401", quantity }),
      );
      expect(state.error).toMatch(/Recarga la página/);
      expect(placeWhatsAppOrder).not.toHaveBeenCalled();
    },
  );

  it("rechaza un producto vacío o demasiado largo", async () => {
    for (const productId of ["", " ", "x".repeat(65)]) {
      const state = await orderProductAction({ error: null }, form({ productId, quantity: "1" }));
      expect(state.error).toMatch(/Recarga la página/);
    }
    expect(placeWhatsAppOrder).not.toHaveBeenCalled();
  });

  it("solo pasa id y cantidad al caso de uso (ignora un precio enviado) y redirige al chat", async () => {
    placeWhatsAppOrder.mockResolvedValue({
      ok: true,
      value: { chatLink: "https://wa.me/?text=x" },
    });
    await expect(
      orderProductAction(
        { error: null },
        form({ productId: " tn-401 ", quantity: "2", unitPrice: "1" }),
      ),
    ).rejects.toThrow("REDIRECT:https://wa.me/?text=x");
    expect(placeWhatsAppOrder).toHaveBeenCalledWith([{ productId: "tn-401", quantity: 2 }]);
  });

  it("sin cantidad pide una unidad", async () => {
    placeWhatsAppOrder.mockResolvedValue({
      ok: true,
      value: { chatLink: "https://wa.me/?text=x" },
    });
    await expect(
      orderProductAction({ error: null }, form({ productId: "tn-401" })),
    ).rejects.toThrow("REDIRECT");
    expect(placeWhatsAppOrder).toHaveBeenCalledWith([{ productId: "tn-401", quantity: 1 }]);
  });

  it("traduce el error de negocio a un texto para el cliente", async () => {
    placeWhatsAppOrder.mockResolvedValue({
      ok: false,
      error: { code: "order_line.product_unavailable", productId: "x" },
    });
    const state = await orderProductAction(
      { error: null },
      form({ productId: "x", quantity: "1" }),
    );
    expect(state.error).toMatch(/agotó/);
  });
});
