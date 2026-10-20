import { type Clock, err, ok, type Result } from "@/shared/kernel";

import {
  createQuoteRequest,
  firstName,
  type LegalDocumentVersions,
  type QuoteField,
  type QuoteRequestInput,
} from "../../domain";
import type { QuoteInbox } from "../ports";

export interface RequestQuoteError {
  readonly code: "quote.invalid";
  readonly fields: readonly QuoteField[];
}

/**
 * Recibe una solicitud de cotización por correo (requisito C9). Las versiones aceptadas son las vigentes
 * en el servidor, no las que diga el navegador.
 */
export function makeRequestQuote(deps: {
  readonly inbox: QuoteInbox;
  readonly clock: Clock;
  readonly legalVersions: LegalDocumentVersions;
}) {
  return async function requestQuote(
    input: QuoteRequestInput,
  ): Promise<Result<{ firstName: string; email: string }, RequestQuoteError>> {
    const request = createQuoteRequest(input);
    if (!request.ok) return err({ code: "quote.invalid", fields: request.error });
    const now = deps.clock.now();
    await deps.inbox.deliver({
      request: request.value,
      receivedAt: now,
      consent: {
        termsVersion: deps.legalVersions.terms,
        termsAcceptedAt: now,
        privacyVersion: deps.legalVersions.privacy,
        privacyAcceptedAt: now,
      },
    });
    return ok({ firstName: firstName(request.value), email: request.value.email });
  };
}
