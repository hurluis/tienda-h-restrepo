import { err, ok, type Result } from "@/shared/kernel";

/**
 * Solicitud de cotización por correo (requisito C9). Los datos personales solo se guardan si la persona
 * acepta los Términos y condiciones y autoriza su tratamiento según la Política de privacidad
 * (Ley 1581 de 2012). Son dos aceptaciones separadas: ninguna implica la otra.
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
  readonly termsConsent: boolean;
  readonly dataConsent: boolean;
}

/** Campos que se validan. `createQuoteRequest` los reporta en el orden del formulario (el primero recibe el foco). */
export type QuoteField = "fullName" | "mobile" | "email" | "termsConsent" | "dataConsent";

export const QUOTE_MESSAGE_MAX = 600;
const MOBILE = /^3\d{9}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Valida y normaliza la solicitud. Devuelve todos los campos con error a la vez. */
// Caracteres de control (salvo saltos de línea y tabulador): no se ven y la base de datos rechaza el nulo.
const CONTROL_CHARACTERS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const clean = (text: string): string => text.replace(CONTROL_CHARACTERS, "");
/** Largo en caracteres, como lo cuenta PostgreSQL: un emoji es uno, no dos. */
const characters = (text: string): number => [...text].length;

export function createQuoteRequest(
  input: QuoteRequestInput,
): Result<QuoteRequest, readonly QuoteField[]> {
  const fullName = clean(input.fullName).trim().replace(/\s+/g, " ");
  const mobile = input.mobile.replace(/\D/g, "").replace(/^57(?=3\d{9}$)/, "");
  const email = clean(input.email).trim().toLowerCase();
  const issues: QuoteField[] = [];
  if (characters(fullName) < 2 || characters(fullName) > 80) issues.push("fullName");
  if (!MOBILE.test(mobile)) issues.push("mobile");
  if (email.length > 120 || !EMAIL.test(email)) issues.push("email");
  if (!input.termsConsent) issues.push("termsConsent");
  if (!input.dataConsent) issues.push("dataConsent");
  if (issues.length > 0) return err(issues);
  return ok({
    fullName,
    mobile,
    email,
    company: clean(input.company).trim().slice(0, 80),
    productReference: clean(input.productReference).trim().slice(0, 30),
    message: clean(input.message).trim().slice(0, QUOTE_MESSAGE_MAX),
  });
}

export const firstName = (request: QuoteRequest): string => request.fullName.split(" ")[0] ?? "";

/** Versiones vigentes de los documentos que la persona acepta (la fecha de vigencia de cada uno). */
export interface LegalDocumentVersions {
  readonly terms: string;
  readonly privacy: string;
}

/**
 * Prueba de la autorización (Decreto 1377 de 2013, art. 7): qué versión de cada documento aceptó la
 * persona y en qué momento.
 */
export interface LegalConsent {
  readonly termsVersion: string;
  readonly termsAcceptedAt: Date;
  readonly privacyVersion: string;
  readonly privacyAcceptedAt: Date;
}

/** Lo que recibe el negocio: la solicitud, cuándo llegó y la prueba de las aceptaciones. */
export interface QuoteSubmission {
  readonly request: QuoteRequest;
  readonly receivedAt: Date;
  readonly consent: LegalConsent;
}
