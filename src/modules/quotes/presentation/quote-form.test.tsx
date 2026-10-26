import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { QuoteForm } from "./quote-form";
import type { QuoteFormState } from "./quote-form-state";

const products = [
  { reference: "TN-401", label: "Tóner negro (Nuevo)" },
  { reference: "MF-4501-CN", label: "Multifuncional (Reacondicionada)" },
];

/** Devuelve lo que el servidor contestaría con un celular inválido: lo escrito vuelve en `values`. */
const rejectMobile = vi.fn(
  async (_state: QuoteFormState, formData: FormData): Promise<QuoteFormState> => ({
    status: "invalid",
    fields: ["mobile"],
    values: {
      fullName: String(formData.get("fullName")),
      mobile: String(formData.get("mobile")),
      productReference: String(formData.get("productReference")),
      termsConsent: formData.get("termsConsent") === "on" ? "on" : "",
      dataConsent: formData.get("dataConsent") === "on" ? "on" : "",
    },
    firstName: "",
    email: "",
  }),
);

describe("QuoteForm (requisito C9)", () => {
  it("tras un error de validación conserva las aceptaciones y el producto elegidos", async () => {
    render(<QuoteForm action={rejectMobile} products={products} />);
    await userEvent.type(screen.getByLabelText("Nombre completo"), "Ana Gómez");
    await userEvent.type(screen.getByLabelText("Celular"), "12345");
    await userEvent.selectOptions(screen.getByLabelText(/Producto de interés/), "MF-4501-CN");
    await userEvent.click(screen.getByLabelText(/Acepto los Términos y condiciones/));
    await userEvent.click(screen.getByLabelText(/Autorizo el tratamiento/));
    await userEvent.click(screen.getByRole("button", { name: "Enviar solicitud" }));

    expect(
      await screen.findByText("Escribe un celular de 10 dígitos que empiece por 3."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre completo")).toHaveValue("Ana Gómez");
    expect(screen.getByLabelText(/Acepto los Términos y condiciones/)).toBeChecked();
    expect(screen.getByLabelText(/Autorizo el tratamiento/)).toBeChecked();
    expect(screen.getByLabelText(/Producto de interés/)).toHaveValue("MF-4501-CN");
    expect(screen.getByLabelText("Celular")).toHaveFocus();
  });

  it("la autorización nombra su finalidad (Ley 1581 de 2012)", () => {
    render(<QuoteForm action={rejectMobile} products={products} />);
    expect(screen.getByLabelText(/Autorizo el tratamiento/)).toHaveAccessibleName(
      /para responder mi solicitud de cotización/,
    );
  });

  it("Términos y autorización de datos son dos casillas, cada una con su documento en otra pestaña", () => {
    render(<QuoteForm action={rejectMobile} products={products} />);
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes).toHaveLength(2);
    for (const checkbox of checkboxes) expect(checkbox).not.toBeChecked();
    for (const [name, href] of [
      [/Leer los Términos y condiciones/, "/terminos"],
      [/Leer la Política de privacidad/, "/privacidad"],
    ] as const) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("el campo trampa para robots no se ve ni se puede alcanzar con el teclado", () => {
    const { container } = render(<QuoteForm action={rejectMobile} products={products} />);
    const trap = container.querySelector<HTMLInputElement>('input[name="website"]');
    expect(trap).not.toBeNull();
    expect(trap).toHaveAttribute("tabindex", "-1");
    expect(trap?.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
