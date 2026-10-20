import type { QuoteSubmission } from "../../domain";

/** Dónde llegan las solicitudes de cotización: la base de datos (y, más adelante, el correo del negocio). */
export interface QuoteInbox {
  deliver(submission: QuoteSubmission): Promise<void>;
}
