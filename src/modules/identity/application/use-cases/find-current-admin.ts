import { type Admin, parseSessionToken } from "../../domain";
import type { AdminDto } from "../dto";
import type { AdminAuthenticator } from "../ports";

const toAdminDto = (admin: Admin): AdminDto => ({
  id: admin.id,
  email: admin.email,
  name: admin.name,
  role: admin.role,
});

/**
 * El administrador de la sesión que trae la cookie, o `null`. Se llama en cada página y cada acción del
 * panel (sección 3.1.5); un token mal formado ni se consulta.
 */
export function makeFindCurrentAdmin(deps: { readonly authenticator: AdminAuthenticator }) {
  return async function findCurrentAdmin(
    token: string | null | undefined,
  ): Promise<AdminDto | null> {
    const session = parseSessionToken(token);
    if (session === null) return null;
    const admin = await deps.authenticator.findAdmin(session);
    return admin === null ? null : toAdminDto(admin);
  };
}
