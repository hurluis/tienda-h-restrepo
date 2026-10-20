import { afterAll, describe } from "vitest";

import { closeTestDatabase, hasTestDatabase, testDatabase } from "@/shared/testing/test-database";

import type { QuoteSubmission } from "../domain";
import { describeQuoteInboxContract } from "../testing/quote-inbox.contract";

import { createPostgresQuoteInbox } from "./postgres-quote-inbox";

interface QuoteRow {
  readonly full_name: string;
  readonly mobile: string;
  readonly email: string;
  readonly company: string;
  readonly product_reference: string;
  readonly message: string;
  readonly received_at: Date;
  readonly terms_version: string;
  readonly terms_accepted_at: Date;
  readonly privacy_version: string;
  readonly privacy_accepted_at: Date;
}

describe.skipIf(!hasTestDatabase)("cotizaciones en PostgreSQL (tienda_pruebas)", () => {
  const sql = testDatabase();
  afterAll(closeTestDatabase);

  describeQuoteInboxContract("postgres", async () => {
    await sql`truncate tienda.quote_requests`;
    return {
      inbox: createPostgresQuoteInbox(sql),
      received: async () =>
        (await sql<QuoteRow[]>`select * from tienda.quote_requests order by id`).map(
          (row): QuoteSubmission => ({
            request: {
              fullName: row.full_name,
              mobile: row.mobile,
              email: row.email,
              company: row.company,
              productReference: row.product_reference,
              message: row.message,
            },
            receivedAt: row.received_at,
            consent: {
              termsVersion: row.terms_version,
              termsAcceptedAt: row.terms_accepted_at,
              privacyVersion: row.privacy_version,
              privacyAcceptedAt: row.privacy_accepted_at,
            },
          }),
        ),
    };
  });
});
