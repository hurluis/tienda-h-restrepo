import { parseSessionToken } from "../../domain";
import type { AdminAuthenticator } from "../ports";

/** Cierra la sesión de la cookie. Sin sesión, o con un token mal formado, no hay nada que cerrar. */
export function makeSignOut(deps: { readonly authenticator: AdminAuthenticator }) {
  return async function signOut(token: string | null | undefined): Promise<void> {
    const session = parseSessionToken(token);
    if (session !== null) await deps.authenticator.signOut(session);
  };
}
