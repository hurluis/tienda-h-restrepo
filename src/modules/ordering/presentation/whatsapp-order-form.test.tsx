import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CURRENT_LEGAL_VERSIONS,
  LEGAL_CONSENT_COOKIE,
  legalConsentValue,
} from "@/shared/ui/legal-consent-cookie";

import { type OrderFormState, WhatsAppOrderForm } from "./whatsapp-order-form";

beforeEach(() => {
  document.cookie = `${LEGAL_CONSENT_COOKIE}=${legalConsentValue(CURRENT_LEGAL_VERSIONS)}; Path=/`;
});
afterEach(() => {
  document.cookie = `${LEGAL_CONSENT_COOKIE}=; Max-Age=0; Path=/`;
});

describe("WhatsAppOrderForm", () => {
  it("pide una unidad del producto, sin selector, y muestra el error que devuelva el servidor (C6)", async () => {
    const action = vi.fn(async (_state: OrderFormState, _formData: FormData) => ({
      error: "Este producto se agotó.",
    }));
    render(<WhatsAppOrderForm action={action} productId="tn-401" />);
    expect(screen.queryByLabelText("Cantidad")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Pedir por WhatsApp" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Este producto se agotó.");
    const formData = action.mock.calls[0]?.[1] as FormData | undefined;
    expect(formData?.get("productId")).toBe("tn-401");
    expect(formData?.get("quantity")).toBe("1");
  });
});
