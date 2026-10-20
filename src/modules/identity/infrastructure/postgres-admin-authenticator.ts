import type { Sql } from "postgres";

import { err, ok, type Result } from "@/shared/kernel";

import type { AdminAuthenticator } from "../application/ports";
import {
  type Admin,
  isAdminRole,
  parseSessionToken,
  type SessionToken,
  type SignInError,
} from "../domain";

interface SignInRow {
  readonly outcome: string;
  readonly session_token: string | null;
  readonly retry_after_seconds: number | null;
}

interface AdminRow {
  readonly user_id: string;
  readonly email: string;
  readonly name: string;
  readonly role: string;
}

/**
 * postgres.js adjunta a todo error de consulta, también a los de conexión, sus parámetros (aquí la
 * contraseña o el token) como propiedades ocultas que un registro o un servicio de monitoreo podría
 * mostrar. Se relanza un error nuevo que solo lleva la función y el código: el fallo sigue subiendo,
 * sin el secreto.
 */
async function call<T>(fn: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    const code =
      error instanceof Error && "code" in error && typeof error.code === "string"
        ? error.code
        : "sin código";
    throw new Error(`Falló ${fn} en la base de datos (${code})`);
  }
}

function toSignInResult(row: SignInRow | undefined): Result<SessionToken, SignInError> {
  if (row?.outcome === "invalid") return err({ code: "sign_in.invalid_credentials" });
  if (row?.outcome === "throttled" && row.retry_after_seconds !== null) {
    return err({ code: "sign_in.throttled", retryAfterSeconds: row.retry_after_seconds });
  }
  const token = row?.outcome === "ok" ? parseSessionToken(row.session_token) : null;
  // Sin repetir el token: aunque esté mal formado, podría servir.
  if (token === null) throw new Error(`tienda.admin_sign_in respondió "${row?.outcome ?? "nada"}"`);
  return ok(token);
}

function toAdmin(row: AdminRow): Admin {
  if (!isAdminRole(row.role)) throw new Error(`Rol de administrador desconocido: ${row.role}`);
  return { id: row.user_id, email: row.email, name: row.name, role: row.role };
}

/**
 * Ingreso al panel en PostgreSQL (ADR-0018). La base verifica la contraseña con bcrypt, aplica el límite
 * de intentos y guarda solo el sha256 del token: la tienda nunca ve el hash ni tiene permisos sobre las
 * tablas del panel, solo puede llamar a estas funciones (`security definer`).
 */
export function createPostgresAdminAuthenticator(sql: Sql): AdminAuthenticator {
  return {
    signIn: async ({ email, password, client }) => {
      const [row] = await call(
        "tienda.admin_sign_in",
        () => sql<SignInRow[]>`
          select outcome, session_token, retry_after_seconds
          from tienda.admin_sign_in(${email}, ${password}, ${client})`,
      );
      return toSignInResult(row);
    },
    findAdmin: async (token) => {
      const [row] = await call(
        "tienda.admin_current",
        () => sql<AdminRow[]>`
          select user_id, email, name, role from tienda.admin_current(${token})`,
      );
      return row === undefined ? null : toAdmin(row);
    },
    signOut: async (token) => {
      await call("tienda.admin_sign_out", () => sql`select tienda.admin_sign_out(${token})`);
    },
  };
}
