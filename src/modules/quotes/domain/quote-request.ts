import { err, ok, type Result } from "@/shared/kernel";

/**
 * Solicitud de cotización por correo (requisito C9). Los datos personales solo se guardan con
 * autorización expresa (Ley 1581 de 2012).
 */
export interface QuoteRequest {
  readonly fullName: string;
  /** Celular colombiano, 10 dígitos que empiezan por 3. */
  readonly mobile: string;
  readonly email: string;
  readonly company: string;
  readonly productReference: string;
  readonly message: string;
}

export interface QuoteRequestInput {
  readonly fullName: string;
  readonly mobile: string;
  readonly email: string;
  readonly company: string;
  readonly productReference: string;
  readonly message: string;
  readonly dataConsent: boolean;
}

export type QuoteField = "fullName" | "mobile" | "email" | "dataConsent";

export const QUOTE_MESSAGE_MAX = 600;
const MOBILE = /^3\d{9}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Valida y normaliza la solicitud. Devuelve todos los campos con error a la vez. */
export function createQuoteRequest(
  input: QuoteRequestInput,
): Result<QuoteRequest, readonly QuoteField[]> {
  const fullName = input.fullName.trim().replace(/\s+/g, " ");
  const mobile = input.mobile.replace(/\D/g, "").replace(/^57(?=3\d{9}$)/, "");
  const email = input.email.trim().toLowerCase();
  const issues: QuoteField[] = [];
  if (fullName.length < 2 || fullName.length > 80) issues.push("fullName");
  if (!MOBILE.test(mobile)) issues.push("mobile");
  if (email.length > 120 || !EMAIL.test(email)) issues.push("email");
  if (!input.dataConsent) issues.push("dataConsent");
  if (issues.length > 0) return err(issues);
  return ok({
    fullName,
    mobile,
    email,
    company: input.company.trim().slice(0, 80),
    productReference: input.productReference.trim().slice(0, 30),
    message: input.message.trim().slice(0, QUOTE_MESSAGE_MAX),
  });
}

export const firstName = (request: QuoteRequest): string => request.fullName.split(" ")[0] ?? "";
