import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { type OrderFormState, WhatsAppOrderForm } from "./whatsapp-order-form";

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
