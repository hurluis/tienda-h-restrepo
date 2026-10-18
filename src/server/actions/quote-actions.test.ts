import { beforeEach, describe, expect, it, vi } from "vitest";

const requestQuote = vi.fn();
vi.mock("../container", () => ({ container: () => ({ quotes: { requestQuote } }) }));
vi.mock("server-only", () => ({}));
const env = { isProductionDeployment: false };
vi.mock("@/shared/infrastructure/env", () => ({ serverEnv: () => env }));

const { requestQuoteAction } = await import("./quote-actions");

const idle = { status: "idle" as const, fields: [], values: {}, firstName: "", email: "" };
const form = (fields: Record<string, string | Blob>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};
const valid = { fullName: "Ana", mobile: "3001234567", email: "a@b.co", dataConsent: "on" };
const sentQuietly = { status: "sent", fields: [], values: {}, firstName: "", email: "" };

describe("requestQuoteAction (frontera de confianza con el navegador)", () => {
  beforeEach(() => {
    requestQuote.mockReset();
    env.isProductionDeployment = false;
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
      expect.objectContaining({ fullName: "Ana", company: "", dataConsent: true }),
    );
  });

  it("devuelve los campos con error y conserva lo escrito, también la autorización", async () => {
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
      dataConsent: "on",
    });
    expect(state.values.email).toHaveLength(1_000);
  });

  it.each([
    ["sin marcar", {}],
    ["con un valor distinto de 'on'", { dataConsent: "true" }],
  ])("la autorización %s cuenta como no dada", async (_label, consent) => {
    requestQuote.mockResolvedValue({
      ok: false,
      error: { code: "quote.invalid", fields: ["dataConsent"] },
    });
    const state = await requestQuoteAction(idle, form({ fullName: "Ana", ...consent }));
    expect(requestQuote).toHaveBeenCalledWith(expect.objectContaining({ dataConsent: false }));
    expect(state.values.dataConsent).toBe("");
  });

  it("campos ausentes o que no son texto llegan vacíos al caso de uso", async () => {
    requestQuote.mockResolvedValue({ ok: true, value: { firstName: "Ana", email: "a@b.co" } });
    await requestQuoteAction(idle, form({ fullName: new Blob(["Ana"]), dataConsent: "on" }));
    expect(requestQuote).toHaveBeenCalledWith({
      fullName: "",
      mobile: "",
      email: "",
      company: "",
      productReference: "",
      message: "",
      dataConsent: true,
    });
  });

  it("no depende del estado que mande el navegador", async () => {
    requestQuote.mockResolvedValue({ ok: true, value: { firstName: "Ana", email: "a@b.co" } });
    const state = await requestQuoteAction(null as never, form(valid));
    expect(state.status).toBe("sent");
  });

  it("descarta en silencio un envío con el campo trampa lleno (robot)", async () => {
    expect(await requestQuoteAction(idle, form({ ...valid, website: "spam.example" }))).toEqual(
      sentQuietly,
    );
    expect(requestQuote).not.toHaveBeenCalled();
  });

  it("en producción, mientras no haya correo, no recibe datos personales", async () => {
    env.isProductionDeployment = true;
    expect(await requestQuoteAction(idle, form(valid))).toEqual(sentQuietly);
    expect(requestQuote).not.toHaveBeenCalled();
  });
});
