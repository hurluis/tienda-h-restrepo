import type { QuoteInbox } from "../application/ports";
import type { QuoteSubmission } from "../domain";

/**
 * ponytail: solicitudes en memoria del proceso, con tope; se pierden al reiniciar. Solo para desarrollo y
 * pruebas sin base de datos: en producción `DATABASE_URL` es obligatoria y se usa PostgreSQL (ADR-0018).
 */
export const IN_MEMORY_QUOTES_LIMIT = 1_000;

export function createInMemoryQuoteInbox(limit = IN_MEMORY_QUOTES_LIMIT) {
  const received: QuoteSubmission[] = [];
  const inbox: QuoteInbox = {
    deliver: async (submission) => {
      received.push(submission);
      if (received.length > limit) received.splice(0, received.length - limit);
    },
  };
  return { ...inbox, received: (): readonly QuoteSubmission[] => received };
}
