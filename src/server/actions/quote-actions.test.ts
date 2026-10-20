import { beforeEach, describe, expect, it, vi } from "vitest";

const requestQuote = vi.fn();
vi.mock("../container", () => ({ container: () => ({ quotes: { requestQuote } }) }));
vi.mock("server-only", () => ({}));

const { requestQuoteAction } = await import("./quote-actions");

const idle = { status: "idle" as const, fields: [], values: {}, firstName: "", email: "" };
const form = (fields: Record<string, string | Blob>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};
const valid = {
  fullName: "Ana",
  mobile: "3001234567",
  email: "a@b.co",
  termsConsent: "on",
  dataConsent: "on",
};
const sentQuietly = { status: "sent", fields: [], values: {}, firstName: "", email: "" };

describe("requestQuoteAction (frontera de confianza con el navegador)", () => {
  beforeEach(() => {
    requestQuote.mockReset();
  });

  it("pasa el formulario al caso de uso y confirma con el nombre", async () => {
    requestQuote.mockResolvedValue({ ok: true, value: { firstName: "Ana", email: "a@b.co" } });
    const state = await requestQuoteAction(idle, form(valid));
    expect(state).toEqual({
      status: "sent",
      fields: [],
      values: {},
      firstName: "Ana",
      email: "a@b.co",
    });
    expect(requestQuote).toHaveBeenCalledWith(
      expect.objectContaining({
        fullName: "Ana",
        company: "",
        termsConsent: true,
        dataConsent: true,
      }),
    );
  });

  it("devuelve los campos con error y conserva lo escrito, también las aceptaciones", async () => {
    requestQuote.mockResolvedValue({
      ok: false,
      error: { code: "quote.invalid", fields: ["email"] },
    });
    const state = await requestQuoteAction(
      idle,
      form({ ...valid, email: "x".repeat(2_000), productReference: "TN-401" }),
    );
    expect(state.status).toBe("invalid");
    expect(state.fields).toEqual(["email"]);
    expect(state.values).toMatchObject({
      fullName: "Ana",
      productReference: "TN-401",
      termsConsent: "on",
      dataConsent: "on",
    });
    expect(state.values.email).toHaveLength(1_000);
  });

  it.each([
    ["sin marcar", {}],
    ["con un valor distinto de 'on'", { termsConsent: "true", dataConsent: "true" }],
  ])("cada aceptación %s cuenta como no dada", async (_label, consent) => {
    requestQuote.mockResolvedValue({
      ok: false,
      error: { code: "quote.invalid", fields: ["termsConsent", "dataConsent"] },
    });
    const state = await requestQuoteAction(idle, form({ fullName: "Ana", ...consent }));
    expect(requestQuote).toHaveBeenCalledWith(
      expect.objectContaining({ termsConsent: false, dataConsent: false }),
    );
    expect(state.values).toMatchObject({ termsConsent: "", dataConsent: "" });
  });

  it("marcar solo una casilla no da la otra por aceptada", async () => {
    requestQuote.mockResolvedValue({
      ok: false,
      error: { code: "quote.invalid", fields: ["termsConsent"] },
    });
    await requestQuoteAction(idle, form({ ...valid, termsConsent: "" }));
    expect(requestQuote).toHaveBeenCalledWith(
      expect.objectContaining({ termsConsent: false, dataConsent: true }),
    );
  });

  it("campos ausentes o que no son texto llegan vacíos al caso de uso", async () => {
    requestQuote.mockResolvedValue({ ok: true, value: { firstName: "Ana", email: "a@b.co" } });
    await requestQuoteAction(
      idle,
      form({ fullName: new Blob(["Ana"]), termsConsent: "on", dataConsent: "on" }),
    );
    expect(requestQuote).toHaveBeenCalledWith({
      fullName: "",
      mobile: "",
      email: "",
      company: "",
      productReference: "",
      message: "",
      termsConsent: true,
      dataConsent: true,
    });
  });

  it("no depende del estado que mande el navegador", async () => {
    requestQuote.mockResolvedValue({ ok: true, value: { firstName: "Ana", email: "a@b.co" } });
    const state = await requestQuoteAction(null as never, form(valid));
    expect(state.status).toBe("sent");
  });

  it("si no se puede guardar, avisa y conserva lo escrito para reintentar", async () => {
    requestQuote.mockRejectedValue(new Error("No se pudo guardar la cotización: 57014"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const state = await requestQuoteAction(idle, form({ ...valid, message: "Hola" }));
    expect(state.status).toBe("failed");
    expect(state.values).toMatchObject({ fullName: "Ana", message: "Hola", termsConsent: "on" });
  });

  it("descarta en silencio un envío con el campo trampa lleno (robot)", async () => {
    expect(await requestQuoteAction(idle, form({ ...valid, website: "spam.example" }))).toEqual(
      sentQuietly,
    );
    expect(requestQuote).not.toHaveBeenCalled();
  });
});
