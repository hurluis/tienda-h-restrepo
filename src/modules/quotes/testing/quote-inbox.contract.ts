import { describe, expect, it } from "vitest";

import type { QuoteInbox } from "../application/ports";
import type { QuoteSubmission } from "../domain";

/** Solicitud con todos los campos llenos, para detectar adaptadores que pierdan datos o corran horas. */
export const aQuoteSubmission = (fullName = "Ana María Gómez"): QuoteSubmission => ({
  request: {
    fullName,
    mobile: "3001234567",
    email: "ana@correo.com",
    company: "Papelería Ana",
    productReference: "MF-4501",
    message: "Necesito una multifuncional para unas 20.000 copias al mes.",
  },
  receivedAt: new Date("2026-10-16T15:00:00.123Z"),
  consent: {
    termsVersion: "2026-10-19",
    termsAcceptedAt: new Date("2026-10-16T15:00:00.123Z"),
    privacyVersion: "2026-10-18",
    privacyAcceptedAt: new Date("2026-10-16T15:00:00.456Z"),
  },
});

/**
 * Contrato de `QuoteInbox`. `received` lee lo que quedó guardado, del más antiguo al más reciente: la
 * prueba de la autorización (versión y hora de cada aceptación) debe conservarse tal cual (Ley 1581).
 */
export function describeQuoteInboxContract(
  name: string,
  create: () => Promise<{
    readonly inbox: QuoteInbox;
    readonly received: () => Promise<readonly QuoteSubmission[]>;
  }>,
) {
  describe(`Contrato QuoteInbox: ${name}`, () => {
    it("conserva la solicitud, la hora de llegada y la prueba de cada aceptación", async () => {
      const { inbox, received } = await create();
      await inbox.deliver(aQuoteSubmission("Ana María Gómez"));
      await inbox.deliver(aQuoteSubmission("Beto Ruiz"));
      expect(await received()).toEqual([
        aQuoteSubmission("Ana María Gómez"),
        aQuoteSubmission("Beto Ruiz"),
      ]);
    });
  });
}
