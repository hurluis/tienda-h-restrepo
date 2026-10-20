"use server";

import { QUOTE_TRAP_FIELD, type QuoteFormState } from "@/modules/quotes/presentation";

import { container } from "../container";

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
  // Cada aceptación es una casilla distinta: solo cuenta la marcada ("on"), nunca otro valor.
  const termsConsent = formData.get("termsConsent") === "on";
  const dataConsent = formData.get("dataConsent") === "on";
  // Un robot recibe la misma confirmación que una persona, para que no aprenda a esquivar la trampa.
  if (text(formData, QUOTE_TRAP_FIELD) !== "") {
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
  // React 19 reinicia el formulario tras la acción: lo escrito y lo marcado vuelven como valor por defecto.
  const kept = {
    ...values,
    termsConsent: termsConsent ? "on" : "",
    dataConsent: dataConsent ? "on" : "",
  };
  let result;
  try {
    result = await container().quotes.requestQuote({ ...values, termsConsent, dataConsent });
  } catch (error) {
    // La base de datos no respondió: la persona no pierde lo que escribió y puede reintentar.
    console.error("No se pudo recibir la solicitud de cotización", error);
    return { status: "failed", fields: [], values: kept, firstName: "", email: "" };
  }
  if (!result.ok) {
    return {
      status: "invalid",
      fields: result.error.fields,
      values: kept,
      firstName: "",
      email: "",
    };
  }
  return { status: "sent", fields: [], values: {}, ...result.value };
}
