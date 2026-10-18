import { describe, expect, it, vi } from "vitest";

import { fixedClock } from "@/shared/testing/fixed-clock";

import { makeRequestQuote } from "./request-quote";

const input = {
  fullName: "Ana Gómez",
  mobile: "3001234567",
  email: "ana@correo.com",
  company: "",
  productReference: "",
  message: "",
  dataConsent: true,
};

describe("requestQuote", () => {
  it("entrega la solicitud válida con la hora de recibido", async () => {
    const deliver = vi.fn(async () => {});
    const requestQuote = makeRequestQuote({
      inbox: { deliver },
      clock: fixedClock("2026-10-16T15:00:00Z"),
    });
    expect(await requestQuote(input)).toEqual({
      ok: true,
      value: { firstName: "Ana", email: "ana@correo.com" },
    });
    expect(deliver).toHaveBeenCalledWith(
      expect.objectContaining({ fullName: "Ana Gómez" }),
      new Date("2026-10-16T15:00:00Z"),
    );
  });

  it("no entrega nada si faltan datos", async () => {
    const deliver = vi.fn(async () => {});
    const requestQuote = makeRequestQuote({
      inbox: { deliver },
      clock: fixedClock("2026-10-16T15:00:00Z"),
    });
    expect(await requestQuote({ ...input, dataConsent: false })).toEqual({
      ok: false,
      error: { code: "quote.invalid", fields: ["dataConsent"] },
    });
    expect(deliver).not.toHaveBeenCalled();
  });
});
