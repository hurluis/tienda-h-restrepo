import { describe, expect, it } from "vitest";

import { createInMemoryQuoteInbox } from "./in-memory-quote-inbox";

const request = (fullName: string) => ({
  fullName,
  mobile: "3001234567",
  email: "a@b.co",
  company: "",
  productReference: "",
  message: "",
});

describe("bandeja de cotizaciones en memoria", () => {
  it("guarda las solicitudes y descarta las más viejas al pasar el tope", async () => {
    const inbox = createInMemoryQuoteInbox(2);
    const at = new Date("2026-10-16T15:00:00Z");
    await inbox.deliver(request("Ana"), at);
    await inbox.deliver(request("Beto"), at);
    await inbox.deliver(request("Carla"), at);
    expect(inbox.received().map((item) => item.request.fullName)).toEqual(["Beto", "Carla"]);
  });
});
