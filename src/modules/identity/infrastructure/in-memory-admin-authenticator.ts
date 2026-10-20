import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";

import { type Clock, err, ok } from "@/shared/kernel";

import type { AdminAuthenticator } from "../application/ports";
import {
  type Admin,
  type AdminRole,
  type FailureCount,
  isForgotten,
  isSessionActive,
  normalizeEmail,
  recordFailure,
  retryAfterSeconds,
  SESSION_TOKEN_BYTES,
  sessionExpiresAt,
  sessionTokenFromBytes,
  SIGN_IN_THROTTLE,
  type SessionTimes,
} from "../domain";

export interface InMemoryAdminAccount {
  readonly email: string;
  readonly name: string;
  readonly role: AdminRole;
  readonly password: string;
}

const KEY_LENGTH = 64;
const derive = (password: string, salt: Buffer): Buffer => scryptSync(password, salt, KEY_LENGTH);
const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");

/**
 * ponytail: cuentas, sesiones y contadores de intentos en la memoria del proceso; se pierden al
 * reiniciar y no se comparten entre instancias. Solo para desarrollo y `npm run test:e2e` sin base de
 * datos, con la cuenta de demostración del entorno: en producción `DATABASE_URL` es obligatoria y el
 * ingreso lo verifica PostgreSQL. Sin cuentas, el ingreso siempre falla.
 *
 * Imita a `tienda.admin_sign_in`: la contraseña se guarda derivada con scrypt y se compara en tiempo
 * constante, la política de intentos es la del dominio, del token solo se guarda el sha256 y los
 * contadores usan llaves con sal, sin el correo ni la IP.
 */
export function createInMemoryAdminAuthenticator(options: {
  readonly accounts: readonly InMemoryAdminAccount[];
  readonly clock: Clock;
}): AdminAuthenticator {
  const { clock } = options;
  const accounts = new Map(
    options.accounts.map((account) => {
      const email = normalizeEmail(account.email);
      const salt = randomBytes(16);
      const admin: Admin = { id: randomUUID(), email, name: account.name, role: account.role };
      return [email, { admin, salt, key: derive(account.password, salt) }];
    }),
  );
  // Un correo que no existe se compara contra una clave al azar con el mismo costo: tarda lo mismo.
  const decoy = { salt: randomBytes(16), key: randomBytes(KEY_LENGTH) };
  const keySalt = randomBytes(32).toString("hex");
  const throttleKey = (text: string) => sha256(`${keySalt}:${text}`);
  const failures = new Map<string, FailureCount>();
  const sessions = new Map<string, SessionTimes & { readonly admin: Admin }>();

  return {
    signIn: async ({ email, password, client }) => {
      const now = clock.now();
      const normalized = normalizeEmail(email);
      const pairKey = throttleKey(`pair:${normalized}:${client}`);
      const clientKey = throttleKey(`client:${client}`);
      const wait = retryAfterSeconds([failures.get(pairKey), failures.get(clientKey)], now);
      if (wait !== null) return err({ code: "sign_in.throttled", retryAfterSeconds: wait });

      const account = accounts.get(normalized);
      const expected = account ?? decoy;
      const matches = timingSafeEqual(derive(password, expected.salt), expected.key);
      if (account !== undefined && matches) {
        failures.delete(pairKey);
        const token = sessionTokenFromBytes(randomBytes(SESSION_TOKEN_BYTES));
        sessions.set(sha256(token), {
          admin: account.admin,
          expiresAt: sessionExpiresAt(now),
          lastSeenAt: now,
        });
        return ok(token);
      }

      for (const [key, count] of failures) if (isForgotten(count, now)) failures.delete(key);
      failures.set(pairKey, recordFailure(SIGN_IN_THROTTLE.pair, failures.get(pairKey), now));
      failures.set(clientKey, recordFailure(SIGN_IN_THROTTLE.client, failures.get(clientKey), now));
      return err({ code: "sign_in.invalid_credentials" });
    },

    findAdmin: async (token) => {
      const now = clock.now();
      const key = sha256(token);
      const session = sessions.get(key);
      if (session === undefined) return null;
      if (!isSessionActive(session, now)) {
        sessions.delete(key);
        return null;
      }
      sessions.set(key, { ...session, lastSeenAt: now });
      return session.admin;
    },

    signOut: async (token) => {
      sessions.delete(sha256(token));
    },
  };
}
