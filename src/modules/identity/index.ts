/**
 * API pública del módulo de identidad: el ingreso al panel de administración (sección 3.1).
 * Otros módulos y la capa web solo importan desde aquí, nunca desde carpetas internas.
 */
export * from "./application";
export {
  ADMIN_ROLE_LABELS,
  ADMIN_ROLES,
  parseSessionToken,
  SESSION_IDLE_SECONDS,
  SESSION_LIFETIME_SECONDS,
} from "./domain";
export type { AdminRole, SessionToken, SignInError } from "./domain";
