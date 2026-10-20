import { vi } from "vitest";

import { err } from "@/shared/kernel";

import type { AdminAuthenticator } from "../application/ports";
import { type Admin, sessionTokenFromBytes } from "../domain";

/** Un token bien formado: `abab…ab`. */
export const A_TOKEN = sessionTokenFromBytes(new Uint8Array(32).fill(0xab));

export const anAdmin = (overrides: Partial<Admin> = {}): Admin => ({
  id: "6f1c2c1e-5d0e-4b8e-9a35-0d4f1f3f8a10",
  email: "duena@tienda.test",
  name: "Dueña de prueba",
  role: "owner",
  ...overrides,
});

/**
 * Doble del puerto para probar casos de uso: registra las llamadas y responde lo que pida cada prueba.
 * Por defecto rechaza el ingreso y no conoce ninguna sesión.
 */
export function authenticatorStub(overrides: Partial<AdminAuthenticator> = {}) {
  return {
    signIn: vi.fn<AdminAuthenticator["signIn"]>(async () =>
      err({ code: "sign_in.invalid_credentials" }),
    ),
    findAdmin: vi.fn<AdminAuthenticator["findAdmin"]>(async () => null),
    signOut: vi.fn<AdminAuthenticator["signOut"]>(async () => {}),
    ...overrides,
  };
}
