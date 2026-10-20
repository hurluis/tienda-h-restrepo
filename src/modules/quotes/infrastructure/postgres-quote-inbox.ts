import postgres, { type Sql } from "postgres";

import type { QuoteInbox } from "../application/ports";
import type { QuoteSubmission } from "../domain";

/**
 * Solicitudes de cotización en PostgreSQL (ADR-0018), con la prueba de la autorización de datos:
 * versión y hora de aceptación de los Términos y de la Política de privacidad (Ley 1581 de 2012).
 */
export function createPostgresQuoteInbox(sql: Sql): QuoteInbox {
  return {
    deliver: async ({ request, receivedAt, consent }) => {
      try {
        await insert(sql, request, receivedAt, consent);
      } catch (error) {
        // El error de PostgreSQL trae la fila completa en `detail` (nombre, celular, correo): no se
        // registra con datos personales, solo el código y la restricción.
        if (!(error instanceof postgres.PostgresError)) throw error;
        throw new Error(
          `No se pudo guardar la cotización: ${error.code} ${error.constraint_name ?? ""}`,
        );
      }
    },
  };
}

function insert(
  sql: Sql,
  request: QuoteSubmission["request"],
  receivedAt: Date,
  consent: QuoteSubmission["consent"],
) {
  return sql`
        insert into tienda.quote_requests ${sql({
          full_name: request.fullName,
          mobile: request.mobile,
          email: request.email,
          company: request.company,
          product_reference: request.productReference,
          message: request.message,
          received_at: receivedAt,
          terms_version: consent.termsVersion,
          terms_accepted_at: consent.termsAcceptedAt,
          privacy_version: consent.privacyVersion,
          privacy_accepted_at: consent.privacyAcceptedAt,
        })}`;
}
