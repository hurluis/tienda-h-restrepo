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
  termsConsent: true,
  dataConsent: true,
};
const legalVersions = { terms: "2026-10-19", privacy: "2026-10-18" };

describe("requestQuote", () => {
  it("entrega la solicitud con la hora y la prueba de cada aceptación con su versión vigente", async () => {
    const deliver = vi.fn(async () => {});
    const requestQuote = makeRequestQuote({
      inbox: { deliver },
      clock: fixedClock("2026-10-16T15:00:00Z"),
      legalVersions,
    });
    expect(await requestQuote(input)).toEqual({
      ok: true,
      value: { firstName: "Ana", email: "ana@correo.com" },
    });
    const at = new Date("2026-10-16T15:00:00Z");
    expect(deliver).toHaveBeenCalledWith({
      request: expect.objectContaining({ fullName: "Ana Gómez" }),
      receivedAt: at,
      consent: {
        termsVersion: "2026-10-19",
        termsAcceptedAt: at,
        privacyVersion: "2026-10-18",
        privacyAcceptedAt: at,
      },
    });
  });

  it("no entrega nada si faltan datos", async () => {
    const deliver = vi.fn(async () => {});
    const requestQuote = makeRequestQuote({
      inbox: { deliver },
      clock: fixedClock("2026-10-16T15:00:00Z"),
      legalVersions,
    });
    expect(await requestQuote({ ...input, termsConsent: false, dataConsent: false })).toEqual({
      ok: false,
      error: { code: "quote.invalid", fields: ["termsConsent", "dataConsent"] },
    });
    expect(deliver).not.toHaveBeenCalled();
  });
});
