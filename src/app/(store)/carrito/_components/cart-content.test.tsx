import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PurchasableProductDto } from "@/modules/catalog";
import type { CartView } from "@/modules/ordering";
import { cop } from "@/shared/kernel";

import { CartContent } from "./cart-content";

const { getCartView, getCartProducts } = vi.hoisted(() => ({
  getCartView: vi.fn(),
  getCartProducts: vi.fn(),
}));

// El carrito lee la cookie y las acciones son del servidor: aquí solo importa lo que se pinta.
vi.mock("@/server/cart", () => ({ getCartView, getCartProducts }));
vi.mock("@/server/actions/cart-actions", () => ({
  changeCartQuantityAction: vi.fn(),
  removeFromCartAction: vi.fn(),
  sendCartOrderAction: vi.fn(),
}));

const product: PurchasableProductDto = {
  id: "pf",
  slug: "papel-a4",
  reference: "PF-A4-20",
  name: "Papel A4",
  category: { slug: "papeleria", name: "Papelería" },
  condition: "new",
  isUniquePiece: false,
  status: "available",
  image: { src: "/a.webp", alt: "a" },
  price: {
    amount: 17_000,
    regularAmount: 17_000,
    onSale: false,
    savings: 0,
    discountPercent: 0,
    offerEndsOn: null,
  },
  financing: { accepted: false, note: "" },
  maxOrderQuantity: 10,
};

const view: CartView = {
  lines: [
    {
      productId: "pf",
      quantity: 2,
      isAvailable: true,
      unitPrice: cop(17_000),
      subtotal: cop(34_000),
    },
  ],
  orderItems: [{ productId: "pf", quantity: 2 }],
  total: cop(34_000),
};

describe("CartContent", () => {
  beforeEach(() => {
    getCartView.mockResolvedValue(view);
    getCartProducts.mockResolvedValue([product]);
  });

  it("el resumen avisa que se reciben tarjetas débito y crédito, junto al botón de pedir, sin enlaces", async () => {
    render(await CartContent());
    const summary = screen.getByRole("complementary", { name: "Resumen del pedido" });
    expect(summary).toHaveTextContent("Recibimos todas las tarjetas, débito y crédito.");
    const notice = screen.getByText("Recibimos todas las tarjetas, débito y crédito.");
    expect(notice.closest("p")?.querySelector("a, button, input")).toBeNull();
    expect(screen.getByRole("button", { name: "Enviar pedido por WhatsApp" })).toBeInTheDocument();
  });

  it("un carrito vacío no muestra el aviso", async () => {
    getCartView.mockResolvedValue({ lines: [], orderItems: [], total: cop(0) });
    getCartProducts.mockResolvedValue([]);
    render(await CartContent());
    expect(screen.getByRole("heading", { name: "Tu carrito está vacío" })).toBeInTheDocument();
    expect(screen.queryByText(/Recibimos todas las tarjetas/)).not.toBeInTheDocument();
  });
});
