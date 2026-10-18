import type { QuoteField } from "../domain";

export interface QuoteFormState {
  readonly status: "idle" | "invalid" | "sent";
  readonly fields: readonly QuoteField[];
  /** Lo que escribió la persona, para no borrarlo si hay errores. */
  readonly values: Readonly<Record<string, string>>;
  readonly firstName: string;
  readonly email: string;
}

export const IDLE_QUOTE_STATE: QuoteFormState = {
  status: "idle",
  fields: [],
  values: {},
  firstName: "",
  email: "",
};

export type QuoteFormAction = (
  state: QuoteFormState,
  formData: FormData,
) => Promise<QuoteFormState>;

/** Campo oculto que solo llenan los robots; el servidor descarta los envíos que lo traen. */
export const QUOTE_TRAP_FIELD = "website";

/** Qué corregir en cada campo, en palabras del cliente. */
export const QUOTE_FIELD_ERRORS: Readonly<Record<QuoteField, string>> = {
  fullName: "Escribe tu nombre.",
  mobile: "Escribe un celular de 10 dígitos que empiece por 3.",
  email: "Revisa el correo: debe verse como nombre@correo.com.",
  dataConsent: "Necesitamos tu autorización para responderte.",
};
