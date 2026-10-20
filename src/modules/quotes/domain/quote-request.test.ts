import { describe, expect, it } from "vitest";

import { createQuoteRequest, firstName, QUOTE_MESSAGE_MAX } from "./quote-request";

const valid = {
  fullName: "  Ana   María Gómez ",
  mobile: "300 123 4567",
  email: " Ana@Correo.COM ",
  company: " Papelería Ana ",
  productReference: "MF-4501",
  message: "Necesito una multifuncional",
  termsConsent: true,
  dataConsent: true,
};

describe("solicitud de cotización (C9)", () => {
  it("normaliza nombre, celular y correo", () => {
    const result = createQuoteRequest({ ...valid, mobile: "+57 300-123-4567" });
    expect(result).toEqual({
      ok: true,
      value: {
        fullName: "Ana María Gómez",
        mobile: "3001234567",
        email: "ana@correo.com",
        company: "Papelería Ana",
        productReference: "MF-4501",
        message: "Necesito una multifuncional",
      },
    });
    if (result.ok) expect(firstName(result.value)).toBe("Ana");
  });

  it("reporta todos los campos con error a la vez, en el orden del formulario", () => {
    expect(
      createQuoteRequest({
        ...valid,
        fullName: "A",
        mobile: "2001234567",
        email: "ana@correo",
        termsConsent: false,
        dataConsent: false,
      }),
    ).toEqual({
      ok: false,
      error: ["fullName", "mobile", "email", "termsConsent", "dataConsent"],
    });
  });

  it.each([
    ["sin aceptar los Términos", { termsConsent: false }, ["termsConsent"]],
    ["sin autorizar el tratamiento de datos", { dataConsent: false }, ["dataConsent"]],
  ])("no se recibe %s: son dos aceptaciones separadas (Ley 1581)", (_label, consent, fields) => {
    expect(createQuoteRequest({ ...valid, ...consent })).toEqual({ ok: false, error: fields });
  });

  it("cuenta caracteres como la base de datos y quita los de control", () => {
    expect(createQuoteRequest({ ...valid, fullName: "😀" })).toEqual({
      ok: false,
      error: ["fullName"],
    });
    const result = createQuoteRequest({
      ...valid,
      fullName: "Ana\u0000",
      message: "Hola\u0000\nchao",
    });
    expect(result.ok && [result.value.fullName, result.value.message]).toEqual([
      "Ana",
      "Hola\nchao",
    ]);
  });

  it("recorta el mensaje al máximo permitido", () => {
    const result = createQuoteRequest({ ...valid, message: "x".repeat(QUOTE_MESSAGE_MAX + 50) });
    expect(result.ok && result.value.message.length).toBe(QUOTE_MESSAGE_MAX);
  });
});
