import { beforeEach, describe, expect, it, vi } from "vitest";

import { A_TOKEN } from "@/modules/identity/testing/admin-authenticator-stub";

const signIn = vi.fn();
const signOut = vi.fn();
vi.mock("../container", () => ({ container: () => ({ identity: { signIn, signOut } }) }));
const savePanelSession = vi.fn();
const clearPanelSession = vi.fn();
const readPanelSessionToken = vi.fn();
const requestClientAddress = vi.fn(async () => "203.0.113.7");
vi.mock("../panel-session", () => ({
  savePanelSession,
  clearPanelSession,
  readPanelSessionToken,
  requestClientAddress,
}));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
}));

const { signInAction, signOutAction } = await import("./panel-session-actions");

const idle = { error: null, email: "" };
const form = (fields: Record<string, string | Blob>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};
const PASSWORD = "una-clave-de-prueba-larga";

describe("signInAction (ingreso al panel, sección 3.1)", () => {
  beforeEach(() => {
    signIn.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("abre la sesión, guarda la cookie y lleva a la lista", async () => {
    signIn.mockResolvedValue({ ok: true, value: A_TOKEN });
    await expect(
      signInAction(idle, form({ email: " Duena@Tienda.test ", password: PASSWORD })),
    ).rejects.toThrow("REDIRECT:/trastienda-k7m2q9");
    // El correo se normaliza en el caso de uso; el origen sale de los encabezados, no del formulario.
    expect(signIn).toHaveBeenCalledWith({
      email: " Duena@Tienda.test ",
      password: PASSWORD,
      client: "203.0.113.7",
    });
    expect(savePanelSession).toHaveBeenCalledWith(A_TOKEN);
  });

  it("con credenciales malas devuelve el motivo y conserva solo el correo", async () => {
    signIn.mockResolvedValue({ ok: false, error: { code: "sign_in.invalid_credentials" } });
    const state = await signInAction(idle, form({ email: " a@b.co ", password: "mala" }));
    expect(state).toEqual({ error: { code: "sign_in.invalid_credentials" }, email: "a@b.co" });
    expect(savePanelSession).not.toHaveBeenCalled();
  });

  it("informa el bloqueo por intentos con su espera", async () => {
    const error = { code: "sign_in.throttled", retryAfterSeconds: 120 };
    signIn.mockResolvedValue({ ok: false, error });
    expect(await signInAction(idle, form({ email: "a@b.co", password: "x" }))).toEqual({
      error,
      email: "a@b.co",
    });
  });

  it("un formulario alterado (archivos o textos enormes) no consulta y responde igual", async () => {
    const altered: Record<string, string | Blob>[] = [
      { email: new Blob(["a@b.co"]), password: PASSWORD },
      { email: "a@b.co" },
      { email: "a@b.co", password: "x".repeat(1_001) },
    ];
    for (const fields of altered) {
      expect(await signInAction(idle, form(fields))).toEqual({
        error: { code: "sign_in.invalid_credentials" },
        email: "",
      });
    }
    expect(signIn).not.toHaveBeenCalled();
  });

  it("si no se pudo verificar, avisa sin filtrar el error y sin registrar la contraseña", async () => {
    signIn.mockRejectedValue(Object.assign(new Error("connect ETIMEDOUT"), { code: "ETIMEDOUT" }));
    const state = await signInAction(idle, form({ email: "a@b.co", password: PASSWORD }));
    expect(state).toEqual({ error: { code: "sign_in.unavailable" }, email: "a@b.co" });
    expect(console.error).toHaveBeenCalledWith(expect.any(String), {
      name: "Error",
      code: "ETIMEDOUT",
      message: "connect ETIMEDOUT",
    });
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(PASSWORD);
  });
});

describe("signOutAction (Salir)", () => {
  beforeEach(() => {
    signOut.mockReset();
    readPanelSessionToken.mockResolvedValue(A_TOKEN);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("cierra la sesión en el servidor, borra la cookie y vuelve al ingreso", async () => {
    await expect(signOutAction()).rejects.toThrow("REDIRECT:/trastienda-k7m2q9/ingreso");
    expect(signOut).toHaveBeenCalledWith(A_TOKEN);
    expect(clearPanelSession).toHaveBeenCalled();
  });

  it("si la base no responde, igual borra la cookie de este navegador", async () => {
    signOut.mockRejectedValue("sin conexión");
    await expect(signOutAction()).rejects.toThrow("REDIRECT:/trastienda-k7m2q9/ingreso");
    expect(clearPanelSession).toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith(expect.any(String), {
      name: "Error",
      code: null,
      message: "sin conexión",
    });
  });
});
