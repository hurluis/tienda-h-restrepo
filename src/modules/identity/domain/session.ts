declare const sessionTokenBrand: unique symbol;

/**
 * Token de una sesión del panel: 32 bytes al azar en hexadecimal (64 caracteres). Viaja solo en la
 * cookie; la base de datos guarda su sha256, así que quien lea la tabla no puede usar las sesiones.
 */
export type SessionToken = string & { readonly [sessionTokenBrand]: "SessionToken" };

export const SESSION_TOKEN_BYTES = 32;

const SESSION_TOKEN = /^[0-9a-f]{64}$/;

/** Valida el token que trae la cookie. Uno mal formado no se consulta: ninguna sesión lo tiene. */
export function parseSessionToken(value: string | null | undefined): SessionToken | null {
  return typeof value === "string" && SESSION_TOKEN.test(value) ? (value as SessionToken) : null;
}

/** Convierte los bytes al azar de un token nuevo en su forma de texto. */
export function sessionTokenFromBytes(bytes: Uint8Array): SessionToken {
  if (bytes.length !== SESSION_TOKEN_BYTES) {
    throw new RangeError(
      `Un token de sesión lleva ${SESSION_TOKEN_BYTES} bytes, no ${bytes.length}`,
    );
  }
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("") as SessionToken;
}

/** Una sesión vence a las 12 horas de abierta o tras 2 horas sin uso (sección 3.1.6). */
export const SESSION_LIFETIME_SECONDS = 12 * 60 * 60;
export const SESSION_IDLE_SECONDS = 2 * 60 * 60;

export interface SessionTimes {
  readonly expiresAt: Date;
  readonly lastSeenAt: Date;
}

export const sessionExpiresAt = (openedAt: Date): Date =>
  new Date(openedAt.getTime() + SESSION_LIFETIME_SECONDS * 1000);

/** Igual que `tienda.admin_current`: vigente antes del vencimiento y con menos de 2 horas sin uso. */
export const isSessionActive = (session: SessionTimes, now: Date): boolean =>
  now.getTime() < session.expiresAt.getTime() &&
  now.getTime() - session.lastSeenAt.getTime() < SESSION_IDLE_SECONDS * 1000;
