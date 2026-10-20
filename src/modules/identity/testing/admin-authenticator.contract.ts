import { describe, expect, it } from "vitest";

import { unwrap } from "@/shared/kernel";

import type { AdminAuthenticator } from "../application/ports";
import { type AdminRole, parseSessionToken, sessionTokenFromBytes } from "../domain";

/** La cuenta con la que se arma el adaptador antes de cada prueba. */
export interface TestAdminAccount {
  readonly email: string;
  readonly name: string;
  readonly role: AdminRole;
  readonly password: string;
}

export const TEST_ADMIN: TestAdminAccount = {
  email: "duena@tienda.test",
  name: "Dueña de prueba",
  role: "owner",
  password: "clave-de-prueba-larga-y-unica",
};

export interface AdminAuthenticatorHarness {
  readonly authenticator: AdminAuthenticator;
  /** Hace pasar el tiempo para las sesiones y los contadores de intentos. */
  readonly travel: (seconds: number) => Promise<void>;
}

// Direcciones reservadas para documentación (RFC 5737).
const HOME = "203.0.113.10";
const ELSEWHERE = "198.51.100.20";
const INVALID = { ok: false, error: { code: "sign_in.invalid_credentials" } };
const FAKE_TOKEN = sessionTokenFromBytes(new Uint8Array(32).fill(7));
// Veinte intentos con correos que no existen verifican contra el hash de relleno, con el costo real.
const SLOW_TEST_TIMEOUT = 60_000;

/**
 * Contrato de `AdminAuthenticator` (secciones 3.1.3, 3.1.5 y 3.1.6). Lo cumplen el adaptador en memoria
 * y el de PostgreSQL, que aplica la política dentro de la base: credenciales, misma respuesta para un
 * correo que no existe, límite de intentos por (correo, origen) y por origen, y vencimiento de sesiones.
 */
export function describeAdminAuthenticatorContract(
  name: string,
  create: (account: TestAdminAccount) => Promise<AdminAuthenticatorHarness>,
) {
  const attempt = (
    authenticator: AdminAuthenticator,
    password: string,
    client = HOME,
    email = TEST_ADMIN.email,
  ) => authenticator.signIn({ email, password, client });

  async function failTimes(authenticator: AdminAuthenticator, times: number, client = HOME) {
    for (let failure = 0; failure < times; failure++) {
      expect(await attempt(authenticator, "clave-equivocada", client)).toEqual(INVALID);
    }
  }

  const retryAfter = async (authenticator: AdminAuthenticator, client = HOME) => {
    const result = await attempt(authenticator, TEST_ADMIN.password, client);
    return !result.ok && result.error.code === "sign_in.throttled"
      ? result.error.retryAfterSeconds
      : null;
  };

  describe(`Contrato AdminAuthenticator: ${name}`, () => {
    it("con el correo y la contraseña correctos abre una sesión que identifica al administrador", async () => {
      const { authenticator } = await create(TEST_ADMIN);
      const token = unwrap(await attempt(authenticator, TEST_ADMIN.password));
      expect(parseSessionToken(token)).toBe(token);
      expect(await authenticator.findAdmin(token)).toEqual({
        id: expect.any(String),
        email: TEST_ADMIN.email,
        name: TEST_ADMIN.name,
        role: TEST_ADMIN.role,
      });
    });

    it("cada ingreso abre una sesión distinta", async () => {
      const { authenticator } = await create(TEST_ADMIN);
      const first = unwrap(await attempt(authenticator, TEST_ADMIN.password));
      const second = unwrap(await attempt(authenticator, TEST_ADMIN.password, ELSEWHERE));
      expect(second).not.toBe(first);
      expect(await authenticator.findAdmin(first)).not.toBeNull();
      expect(await authenticator.findAdmin(second)).not.toBeNull();
    });

    it("el correo no distingue mayúsculas ni espacios alrededor", async () => {
      const { authenticator } = await create(TEST_ADMIN);
      const result = await attempt(authenticator, TEST_ADMIN.password, HOME, " DUENA@Tienda.test ");
      expect(result.ok).toBe(true);
    });

    it("una contraseña equivocada y un correo que no existe reciben la misma respuesta", async () => {
      const { authenticator } = await create(TEST_ADMIN);
      expect(await attempt(authenticator, "clave-equivocada")).toEqual(INVALID);
      expect(await attempt(authenticator, TEST_ADMIN.password, HOME, "nadie@tienda.test")).toEqual(
        INVALID,
      );
    });

    it("tras 5 fallos con el mismo correo y origen bloquea, aun con la contraseña correcta", async () => {
      const { authenticator } = await create(TEST_ADMIN);
      await failTimes(authenticator, 5);
      const seconds = await retryAfter(authenticator);
      expect(seconds).toBeGreaterThan(0);
      expect(seconds).toBeLessThanOrEqual(60);
    });

    it("no bloquea solo por correo: desde otro origen el administrador sigue entrando", async () => {
      const { authenticator } = await create(TEST_ADMIN);
      await failTimes(authenticator, 5);
      expect((await attempt(authenticator, TEST_ADMIN.password, ELSEWHERE)).ok).toBe(true);
    });

    it("el bloqueo vence solo y el siguiente fallo bloquea el doble", async () => {
      const harness = await create(TEST_ADMIN);
      const { authenticator } = harness;
      await failTimes(authenticator, 5);
      await harness.travel(61);
      await failTimes(authenticator, 1);
      const seconds = await retryAfter(authenticator);
      expect(seconds).toBeGreaterThan(60);
      expect(seconds).toBeLessThanOrEqual(120);
      await harness.travel(121);
      expect((await attempt(authenticator, TEST_ADMIN.password)).ok).toBe(true);
    });

    it("el contador vuelve a empezar tras una hora sin fallos", async () => {
      const harness = await create(TEST_ADMIN);
      await failTimes(harness.authenticator, 4);
      await harness.travel(3_601);
      await failTimes(harness.authenticator, 4);
      expect((await attempt(harness.authenticator, TEST_ADMIN.password)).ok).toBe(true);
    });

    it("ingresar bien reinicia el contador de ese correo y origen", async () => {
      const { authenticator } = await create(TEST_ADMIN);
      await failTimes(authenticator, 4);
      expect((await attempt(authenticator, TEST_ADMIN.password)).ok).toBe(true);
      await failTimes(authenticator, 4);
      expect((await attempt(authenticator, TEST_ADMIN.password)).ok).toBe(true);
    });

    it(
      "20 fallos desde un origen, con cualquier correo, bloquean ese origen 30 minutos",
      async () => {
        const { authenticator } = await create(TEST_ADMIN);
        for (let failure = 0; failure < 20; failure++) {
          const email = `intruso-${failure}@tienda.test`;
          expect(await attempt(authenticator, "clave-equivocada", HOME, email)).toEqual(INVALID);
        }
        const seconds = await retryAfter(authenticator);
        expect(seconds).toBeGreaterThan(29 * 60);
        expect(seconds).toBeLessThanOrEqual(30 * 60);
        expect((await attempt(authenticator, TEST_ADMIN.password, ELSEWHERE)).ok).toBe(true);
      },
      SLOW_TEST_TIMEOUT,
    );

    it("cerrar la sesión la invalida", async () => {
      const { authenticator } = await create(TEST_ADMIN);
      const token = unwrap(await attempt(authenticator, TEST_ADMIN.password));
      await authenticator.signOut(token);
      expect(await authenticator.findAdmin(token)).toBeNull();
    });

    it("un token inventado no abre sesión y cerrarlo no falla", async () => {
      const { authenticator } = await create(TEST_ADMIN);
      unwrap(await attempt(authenticator, TEST_ADMIN.password));
      expect(await authenticator.findAdmin(FAKE_TOKEN)).toBeNull();
      await expect(authenticator.signOut(FAKE_TOKEN)).resolves.toBeUndefined();
    });

    it("la sesión vence tras 2 horas sin uso", async () => {
      const harness = await create(TEST_ADMIN);
      const token = unwrap(await attempt(harness.authenticator, TEST_ADMIN.password));
      await harness.travel(2 * 3_600 + 1);
      expect(await harness.authenticator.findAdmin(token)).toBeNull();
    });

    it("usarla la renueva, pero vence a las 12 horas aunque se siga usando", async () => {
      const harness = await create(TEST_ADMIN);
      const token = unwrap(await attempt(harness.authenticator, TEST_ADMIN.password));
      // Siete usos, uno cada hora y media: 10,5 horas con la sesión viva.
      for (let use = 1; use <= 7; use++) {
        await harness.travel(1.5 * 3_600);
        expect(await harness.authenticator.findAdmin(token)).not.toBeNull();
      }
      await harness.travel(1.5 * 3_600);
      expect(await harness.authenticator.findAdmin(token)).toBeNull();
    });
  });
}
