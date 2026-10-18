import { type Clock, err, ok, type Result } from "@/shared/kernel";

import {
  createQuoteRequest,
  firstName,
  type QuoteField,
  type QuoteRequestInput,
} from "../../domain";
import type { QuoteInbox } from "../ports";

export interface RequestQuoteError {
  readonly code: "quote.invalid";
  readonly fields: readonly QuoteField[];
}

/** Recibe una solicitud de cotización por correo (requisito C9). */
export function makeRequestQuote(deps: { readonly inbox: QuoteInbox; readonly clock: Clock }) {
  return async function requestQuote(
    input: QuoteRequestInput,
  ): Promise<Result<{ firstName: string; email: string }, RequestQuoteError>> {
    const request = createQuoteRequest(input);
    if (!request.ok) return err({ code: "quote.invalid", fields: request.error });
    await deps.inbox.deliver(request.value, deps.clock.now());
    return ok({ firstName: firstName(request.value), email: request.value.email });
  };
}
