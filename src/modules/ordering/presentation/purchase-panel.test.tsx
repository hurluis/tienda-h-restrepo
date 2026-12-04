import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CURRENT_LEGAL_VERSIONS,
  LEGAL_CONSENT_COOKIE,
  legalConsentValue,
} from "@/shared/ui/legal-consent-cookie";

import type { CartActionState } from "./cart-action-state";
import { PurchasePanel } from "./purchase-panel";
import type { OrderFormState } from "./whatsapp-order-form";

beforeEach(() => {
  document.cookie = `${LEGAL_CONSENT_COOKIE}=${legalConsentValue(CURRENT_LEGAL_VERSIONS)}; Path=/`;
});
afterEach(() => {
  document.cookie = `${LEGAL_CONSENT_COOKIE}=; Max-Age=0; Path=/`;
});

const orderAction = vi.fn(
  async (_state: OrderFormState, _formData: FormData): Promise<OrderFormState> => ({
    error: "Este producto se agotó.",
  }),
);
const cartAction = vi.fn(
  async (_state: CartActionState, _formData: FormData): Promise<CartActionState> => ({
    status: "added",
    message: "Agregado al carrito",
  }),
);

function renderPanel({ maxQuantity = 3, uniquePiece = false } = {}) {
  render(
    <PurchasePanel
      productId="tn-401"
      maxQuantity={maxQuantity}
      uniquePiece={uniquePiece}
      orderAction={orderAction}
      cartAction={cartAction}
      summary={<span>$ 245.700</span>}
    />,
  );
}

const sentQuantity = (action: typeof orderAction | typeof cartAction) =>
  (action.mock.lastCall?.[1] as FormData | undefined)?.get("quantity");

describe("PurchasePanel (requisitos C6 y C7)", () => {
  beforeEach(() => {
    // jsdom no implementa matchMedia: se simula un escritorio, donde la barra fija no existe.
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
  });

  it("la cantidad va de 1 al máximo del producto", async () => {
    renderPanel();
    const less = screen.getByRole("button", { name: "Una unidad menos" });
    const more = screen.getByRole("button", { name: "Una unidad más" });
    const quantity = screen.getByRole("group", { name: "Cantidad" });
    expect(less).toBeDisabled();
    await userEvent.click(more);
    await userEvent.click(more);
    expect(quantity).toHaveTextContent("3");
    expect(more).toBeDisabled();
    await userEvent.click(less);
    expect(quantity).toHaveTextContent("2");
  });

  it("la cantidad elegida llega a las dos acciones y el error se anuncia", async () => {
    renderPanel();
    await userEvent.click(screen.getByRole("button", { name: "Una unidad más" }));
    await userEvent.click(screen.getByRole("button", { name: "Agregar al carrito" }));
    await vi.waitFor(() => expect(cartAction).toHaveBeenCalled());
    expect(sentQuantity(cartAction)).toBe("2");
    expect((cartAction.mock.lastCall?.[1] as FormData).get("productId")).toBe("tn-401");

    await userEvent.click(screen.getByRole("button", { name: "Pedir por WhatsApp" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Este producto se agotó.");
    expect(sentQuantity(orderAction)).toBe("2");
  });

  it("una pieza única no tiene selector y, recién agregada, queda en 'Ya está en tu carrito' (C15)", async () => {
    renderPanel({ maxQuantity: 1, uniquePiece: true });
    expect(screen.queryByRole("group", { name: "Cantidad" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Agregar al carrito" }));
    expect(await screen.findByRole("button", { name: "Ya está en tu carrito" })).toBeDisabled();
    expect(sentQuantity(cartAction)).toBe("1");
  });

  it("en escritorio la barra fija queda oculta y fuera del tabulador", () => {
    renderPanel();
    const barButton = screen.getByRole("button", { name: "Pedir", hidden: true });
    expect(barButton.parentElement).toHaveAttribute("aria-hidden", "true");
    expect(barButton).toHaveAttribute("tabindex", "-1");
  });
});
