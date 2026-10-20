import { beforeEach, describe, expect, it, vi } from "vitest";

import { A_TOKEN as TOKEN } from "@/modules/identity/testing/admin-authenticator-stub";

const jar = new Map<string, string>();
const set = vi.fn();
const del = vi.fn();
const requestHeaders = new Headers();
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set,
    delete: del,
  }),
  headers: async () => requestHeaders,
}));
const connection = vi.fn(async () => undefined);
vi.mock("next/server", () => ({ connection }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
}));
const findCurrentAdmin = vi.fn();
vi.mock("./container", () => ({ container: () => ({ identity: { findCurrentAdmin } }) }));

const {
  clearPanelSession,
  clientAddress,
  currentPanelSession,
  readPanelSessionToken,
  requestClientAddress,
  requireAdmin,
  requireAdminForAction,
  savePanelSession,
} = await import("./panel-session");
const { PANEL_SESSION_COOKIE } = await import("./panel-cookie");

const ADMIN = { id: "u-1", email: "duena@tienda.test", name: "Dueña", role: "owner" };
const COOKIE = {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  path: "/trastienda-k7m2q9",
};

describe("cookie de la sesión del panel (ADR-0020, decisión 4)", () => {
  beforeEach(() => jar.clear());

  it("se guarda HttpOnly, Secure, SameSite=Strict, solo para el panel y por 12 horas", async () => {
    expect(PANEL_SESSION_COOKIE).toBe("__Secure-jhr-panel");
    await savePanelSession(TOKEN);
    expect(set).toHaveBeenCalledWith("__Secure-jhr-panel", TOKEN, { ...COOKIE, maxAge: 43_200 });
  });

  it("se borra con los mismos atributos (si no, el navegador conserva la del panel)", async () => {
    await clearPanelSession();
    expect(del).toHaveBeenCalledWith({ name: "__Secure-jhr-panel", ...COOKIE });
  });

  it("solo lee un token con la forma de uno", async () => {
    expect(await readPanelSessionToken()).toBeNull();
    jar.set(PANEL_SESSION_COOKIE, "no-es-un-token");
    expect(await readPanelSessionToken()).toBeNull();
    jar.set(PANEL_SESSION_COOKIE, TOKEN);
    expect(await readPanelSessionToken()).toBe(TOKEN);
  });
});

describe("requireAdmin (sección 3.1.5)", () => {
  beforeEach(() => {
    jar.clear();
    findCurrentAdmin.mockReset();
  });

  it("sin cookie lleva al ingreso sin consultar la sesión", async () => {
    await expect(requireAdmin()).rejects.toThrow("REDIRECT:/trastienda-k7m2q9/ingreso");
    expect(findCurrentAdmin).not.toHaveBeenCalled();
  });

  it("con una sesión vencida o cerrada lleva al ingreso", async () => {
    jar.set(PANEL_SESSION_COOKIE, TOKEN);
    findCurrentAdmin.mockResolvedValue(null);
    await expect(requireAdmin()).rejects.toThrow("REDIRECT:/trastienda-k7m2q9/ingreso");
    expect(findCurrentAdmin).toHaveBeenCalledWith(TOKEN);
  });

  it("con una sesión vigente devuelve el administrador y el token para escribir", async () => {
    jar.set(PANEL_SESSION_COOKIE, TOKEN);
    findCurrentAdmin.mockResolvedValue(ADMIN);
    expect(await requireAdmin()).toEqual({ admin: ADMIN, token: TOKEN });
    // Solo en la petición real: una precarga no consulta ni renueva la sesión.
    expect(connection).toHaveBeenCalled();
  });

  it("en una acción, si la base no responde, devuelve 'failed' sin el token en el registro", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    jar.set(PANEL_SESSION_COOKIE, TOKEN);
    findCurrentAdmin.mockRejectedValue(Object.assign(new Error("timeout"), { code: "57014" }));
    expect(await requireAdminForAction()).toBe("failed");
    expect(JSON.stringify(logged.mock.calls)).not.toContain(TOKEN);
  });

  it("en una acción, sin sesión lleva al ingreso y con sesión la devuelve", async () => {
    await expect(requireAdminForAction()).rejects.toThrow("REDIRECT:/trastienda-k7m2q9/ingreso");
    jar.set(PANEL_SESSION_COOKIE, TOKEN);
    findCurrentAdmin.mockResolvedValue(ADMIN);
    expect(await requireAdminForAction()).toEqual({ admin: ADMIN, token: TOKEN });
  });

  it("currentPanelSession no redirige: devuelve null sin sesión", async () => {
    expect(await currentPanelSession()).toBeNull();
    jar.set(PANEL_SESSION_COOKIE, TOKEN);
    findCurrentAdmin.mockResolvedValue(ADMIN);
    expect(await currentPanelSession()).toEqual({ admin: ADMIN, token: TOKEN });
  });
});

describe("origen del cliente para el límite de intentos (ADR-0020)", () => {
  it("toma el primer valor de x-forwarded-for, sin espacios", () => {
    const headers = new Headers({ "x-forwarded-for": " 203.0.113.7 , 10.0.0.1", "x-real-ip": "x" });
    expect(clientAddress(headers)).toBe("203.0.113.7");
  });

  it("sin x-forwarded-for usa x-real-ip, y sin ninguno queda vacío", () => {
    expect(clientAddress(new Headers({ "x-real-ip": " 198.51.100.4 " }))).toBe("198.51.100.4");
    expect(
      clientAddress(new Headers({ "x-forwarded-for": " ", "x-real-ip": "198.51.100.4" })),
    ).toBe("198.51.100.4");
    expect(clientAddress(new Headers())).toBe("");
  });

  it("lee los encabezados de la petición", async () => {
    requestHeaders.set("x-forwarded-for", "192.0.2.10");
    expect(await requestClientAddress()).toBe("192.0.2.10");
  });
});
