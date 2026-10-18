import type { QuoteInbox } from "../application/ports";
import type { QuoteRequest } from "../domain";

/**
 * ponytail: solicitudes en memoria del proceso, con tope; se pierden al reiniciar. Antes de publicar
 * se reemplaza por un adaptador de correo (por ejemplo Resend) que las envíe al negocio (roadmap, C9).
 */
export const IN_MEMORY_QUOTES_LIMIT = 1_000;

export function createInMemoryQuoteInbox(limit = IN_MEMORY_QUOTES_LIMIT) {
  const received: { request: QuoteRequest; receivedAt: Date }[] = [];
  const inbox: QuoteInbox = {
    deliver: async (request, receivedAt) => {
      received.push({ request, receivedAt });
      if (received.length > limit) received.splice(0, received.length - limit);
    },
  };
  return {
    ...inbox,
    received: (): readonly { request: QuoteRequest; receivedAt: Date }[] => received,
  };
}
