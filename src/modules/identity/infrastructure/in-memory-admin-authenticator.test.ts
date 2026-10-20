import { describe, expect, it } from "vitest";

import { unwrap } from "@/shared/kernel";

import {
  describeAdminAuthenticatorContract,
  TEST_ADMIN,
} from "../testing/admin-authenticator.contract";
import { manualClock } from "../testing/manual-clock";

import { createInMemoryAdminAuthenticator } from "./in-memory-admin-authenticator";

const START = "2026-10-20T15:00:00Z";
const INVALID = { ok: false, error: { code: "sign_in.invalid_credentials" } };
const credentials = (email: string, password: string, client = "") => ({ email, password, client });

describeAdminAuthenticatorContract("memoria", async (account) => {
  const time = manualClock(START);
  return {
    authenticator: createInMemoryAdminAuthenticator({ accounts: [account], clock: time.clock }),
    travel: async (seconds) => time.travel(seconds),
  };
});

describe("autenticador en memoria", () => {
  it("sin cuenta de demostración el ingreso siempre falla", async () => {
    const authenticator = createInMemoryAdminAuthenticator({
      accounts: [],
      clock: manualClock(START).clock,
    });
    expect(await authenticator.signIn(credentials(TEST_ADMIN.email, TEST_ADMIN.password))).toEqual(
      INVALID,
    );
    expect(await authenticator.signIn(credentials("", ""))).toEqual(INVALID);
  });

  it("cada cuenta abre su propia sesión", async () => {
    const developer = {
      email: "Dev@Tienda.test",
      name: "Desarrollador",
      role: "developer" as const,
      password: "otra-clave-larga-y-unica",
    };
    const authenticator = createInMemoryAdminAuthenticator({
      accounts: [TEST_ADMIN, developer],
      clock: manualClock(START).clock,
    });
    const sessionOf = async (email: string, password: string) =>
      authenticator.findAdmin(unwrap(await authenticator.signIn(credentials(email, password))));
    const owner = await sessionOf(TEST_ADMIN.email, TEST_ADMIN.password);
    const dev = await sessionOf("dev@tienda.test", developer.password);
    expect(owner?.role).toBe("owner");
    expect(dev).toEqual({
      id: expect.any(String),
      email: "dev@tienda.test",
      name: "Desarrollador",
      role: "developer",
    });
    expect(dev?.id).not.toBe(owner?.id);
  });

  it("la contraseña de una cuenta no sirve para la otra", async () => {
    const authenticator = createInMemoryAdminAuthenticator({
      accounts: [
        TEST_ADMIN,
        { ...TEST_ADMIN, email: "dev@tienda.test", password: "otra-clave-larga" },
      ],
      clock: manualClock(START).clock,
    });
    expect(await authenticator.signIn(credentials("dev@tienda.test", TEST_ADMIN.password))).toEqual(
      INVALID,
    );
  });

  it("los fallos de hace más de un día se olvidan sin cambiar la política", async () => {
    const time = manualClock(START);
    const authenticator = createInMemoryAdminAuthenticator({
      accounts: [TEST_ADMIN],
      clock: time.clock,
    });
    const fail = (client: string) =>
      authenticator.signIn(credentials(TEST_ADMIN.email, "equivocada", client));
    for (let failure = 0; failure < 4; failure++) expect(await fail("10.0.0.1")).toEqual(INVALID);
    time.travel(2 * 24 * 3_600);
    expect(await fail("10.0.0.2")).toEqual(INVALID);
    for (let failure = 0; failure < 4; failure++) expect(await fail("10.0.0.1")).toEqual(INVALID);
    const result = await authenticator.signIn(
      credentials(TEST_ADMIN.email, TEST_ADMIN.password, "10.0.0.1"),
    );
    expect(result.ok).toBe(true);
  });
});
