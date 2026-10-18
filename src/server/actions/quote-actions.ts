"use server";

import { QUOTE_TRAP_FIELD, type QuoteFormState } from "@/modules/quotes/presentation";

import { container } from "../container";
import { quoteFormEnabled } from "../quotes";

const text = (formData: FormData, field: string): string => {
  const value = formData.get(field);
  return typeof value === "string" ? value.slice(0, 1_000) : "";
};

/**
 * Formulario de cotización por correo (requisito C9). Todo se valida en el servidor y no depende
 * del estado que mande el navegador.
 */
export async function requestQuoteAction(
  _state: QuoteFormState,
  formData: FormData,
): Promise<QuoteFormState> {
  const dataConsent = formData.get("dataConsent") === "on";
  // Un robot recibe la misma confirmación que una persona, para que no aprenda a esquivar la trampa.
  if (!quoteFormEnabled() || text(formData, QUOTE_TRAP_FIELD) !== "") {
    return { status: "sent", fields: [], values: {}, firstName: "", email: "" };
  }
  const values = {
    fullName: text(formData, "fullName"),
    mobile: text(formData, "mobile"),
    email: text(formData, "email"),
    company: text(formData, "company"),
    productReference: text(formData, "productReference"),
    message: text(formData, "message"),
  };
  const result = await container().quotes.requestQuote({ ...values, dataConsent });
  if (!result.ok) {
    // React 19 reinicia el formulario tras la acción: lo marcado vuelve como valor por defecto.
    return {
      status: "invalid",
      fields: result.error.fields,
      values: { ...values, dataConsent: dataConsent ? "on" : "" },
      firstName: "",
      email: "",
    };
  }
  return { status: "sent", fields: [], values: {}, ...result.value };
}
