import type { Result } from "@/shared/kernel";

import type { Admin, SessionToken, SignInError } from "../../domain";

/** Un intento de ingreso, ya revisado por el caso de uso. */
export interface SignInAttempt {
  readonly email: string;
  readonly password: string;
  /** Origen del intento: la IP del cliente, o vacío si no se conoce. */
  readonly client: string;
}

/**
 * Verifica las credenciales del panel y lleva sus sesiones. Con base de datos lo hace PostgreSQL
 * (`tienda.admin_sign_in`: bcrypt y límite de intentos dentro de la base); sin ella, una cuenta de
 * demostración en memoria con la misma política.
 */
export interface AdminAuthenticator {
  /** Abre una sesión. Aplica el límite de intentos y responde igual exista o no el correo. */
  signIn(attempt: SignInAttempt): Promise<Result<SessionToken, SignInError>>;
  /** El administrador de una sesión vigente, que con esto se renueva; `null` si venció o no existe. */
  findAdmin(token: SessionToken): Promise<Admin | null>;
  /** Cierra la sesión. Un token que no existe no es un error. */
  signOut(token: SessionToken): Promise<void>;
}
