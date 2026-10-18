import type { QuoteRequest } from "../../domain";

/** Dónde llegan las solicitudes de cotización: hoy memoria; en producción, correo del negocio. */
export interface QuoteInbox {
  deliver(request: QuoteRequest, receivedAt: Date): Promise<void>;
}
