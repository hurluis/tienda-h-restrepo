import { err, type Result } from "@/shared/kernel";

import {
  EMAIL_MAX_LENGTH,
  normalizeEmail,
  PASSWORD_MAX_LENGTH,
  type SessionToken,
  type SignInError,
} from "../../domain";
import type { AdminAuthenticator } from "../ports";

export interface SignInInput {
  readonly email: string;
  readonly password: string;
  /** IP del cliente según el servidor; vacío si no se conoce. */
  readonly client: string;
}

// Una IP en texto ocupa a lo sumo 45 caracteres. El origen sale de un encabezado: se recorta para que un
// valor enorme no viaje a la base de datos.
const CLIENT_MAX_LENGTH = 64;

/**
 * Ingreso al panel (sección 3.1). Un correo o una contraseña vacíos o absurdamente largos se rechazan sin
 * consultar: no pueden ser de una cuenta y no gastan intentos de nadie. La contraseña no se recorta: los
 * espacios también cuentan.
 */
export function makeSignIn(deps: { readonly authenticator: AdminAuthenticator }) {
  return async function signIn(input: SignInInput): Promise<Result<SessionToken, SignInError>> {
    const email = normalizeEmail(input.email);
    const { password } = input;
    if (
      email === "" ||
      email.length > EMAIL_MAX_LENGTH ||
      password === "" ||
      password.length > PASSWORD_MAX_LENGTH
    ) {
      return err({ code: "sign_in.invalid_credentials" });
    }
    return deps.authenticator.signIn({
      email,
      password,
      client: input.client.trim().slice(0, CLIENT_MAX_LENGTH),
    });
  };
}
