import { describe, expect, it } from "vitest";

import type { OrderableProductDto } from "@/modules/catalog";

import { createCatalogOrderableProducts } from "./catalog-orderable-products";
import { createWhatsAppChat } from "./whatsapp-chat";

describe("createWhatsAppChat", () => {
  it("arma el enlace click to chat con el mensaje codificado", () => {
    expect(createWhatsAppChat("573001234567").conversationLink("Hola & gracias")).toBe(
      "https://wa.me/573001234567?text=Hola%20%26%20gracias",
    );
  });

  it("sin número deja que la persona elija el contacto", () => {
    expect(createWhatsAppChat("").conversationLink("Hola")).toBe("https://wa.me/?text=Hola");
  });

  it.each(["300 123 4567", "+573001234567", "123"])("rechaza el número %j", (value) => {
    expect(() => createWhatsAppChat(value)).toThrow(RangeError);
  });
});

describe("createCatalogOrderableProducts", () => {
  const dto: OrderableProductDto = {
    id: "tn-401",
    slug: "toner-tn-401",
    reference: "TN-401",
    name: "Tóner",
    condition: "used",
    status: "available",
    maxOrderQuantity: 1,
    price: {
      amount: 245_700,
      regularAmount: 289_000,
      onSale: true,
      savings: 43_300,
      discountPercent: 15,
      offerEndsOn: "2026-10-31",
    },
    financing: { accepted: true, note: "" },
  };

  it("traduce el contrato del catálogo al modelo de pedidos", async () => {
    const adapter = createCatalogOrderableProducts({
      getOrderableProducts: async (ids) => (ids.includes("tn-401") ? [dto] : []),
      productUrl: (slug) => `https://tienda.test/producto/${slug}`,
    });
    expect(await adapter.findForOrder(["tn-401"])).toEqual([
      {
        productId: "tn-401",
        reference: "TN-401",
        name: "Tóner",
        conditionLabel: "Importada de segunda",
        isAvailable: true,
        maxQuantity: 1,
        unitPrice: 245_700,
        regularUnitPrice: 289_000,
        offerEndsOn: "2026-10-31",
        financingAccepted: true,
        url: "https://tienda.test/producto/toner-tn-401",
      },
    ]);
  });

  it("conserva la ausencia de oferta y el estado agotado", async () => {
    const adapter = createCatalogOrderableProducts({
      getOrderableProducts: async () => [
        { ...dto, status: "sold_out", price: { ...dto.price, onSale: false, offerEndsOn: null } },
      ],
      productUrl: (slug) => slug,
    });
    const [product] = await adapter.findForOrder(["tn-401"]);
    expect(product?.offerEndsOn).toBeNull();
    expect(product?.isAvailable).toBe(false);
  });
});
