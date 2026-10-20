import type { SignInFormError } from "./sign-in-form-state";

/** Texto para quien intenta ingresar. Nunca dice si el correo existe (sección 3.1.3). */
export function signInErrorMessage(error: SignInFormError): string {
  switch (error.code) {
    case "sign_in.invalid_credentials":
      return "Correo o contraseña incorrectos. Revísalos e inténtalo de nuevo.";
    case "sign_in.throttled": {
      const minutes = Math.max(1, Math.ceil(error.retryAfterSeconds / 60));
      const wait = minutes === 1 ? "un minuto" : `${minutes} minutos`;
      return `Demasiados intentos. Espera ${wait} e inténtalo de nuevo.`;
    }
    case "sign_in.unavailable":
      return "No pudimos verificar el ingreso. Inténtalo de nuevo en un momento.";
  }
}
