import { describe, expect, it } from "vitest";

import { aQuoteSubmission, describeQuoteInboxContract } from "../testing/quote-inbox.contract";

import { createInMemoryQuoteInbox } from "./in-memory-quote-inbox";

describeQuoteInboxContract("memoria", async () => {
  const inbox = createInMemoryQuoteInbox();
  return { inbox, received: async () => inbox.received() };
});

describe("bandeja de cotizaciones en memoria", () => {
  it("guarda las solicitudes y descarta las más viejas al pasar el tope", async () => {
    const inbox = createInMemoryQuoteInbox(2);
    await inbox.deliver(aQuoteSubmission("Ana"));
    await inbox.deliver(aQuoteSubmission("Beto"));
    await inbox.deliver(aQuoteSubmission("Carla"));
    expect(inbox.received().map((item) => item.request.fullName)).toEqual(["Beto", "Carla"]);
  });
});
