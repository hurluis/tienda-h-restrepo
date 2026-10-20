/** Largo máximo de un correo (RFC 5321). */
export const EMAIL_MAX_LENGTH = 254;

/**
 * La contraseña del panel tiene 16 caracteres o más y vive en un gestor de contraseñas (sección 3.1.1).
 * Un texto más largo que este tope no es un intento real: se rechaza sin verificarlo.
 */
export const PASSWORD_MAX_LENGTH = 256;

/** El correo se compara sin mayúsculas ni espacios alrededor, igual que en la base de datos. */
export const normalizeEmail = (email: string): string => email.trim().toLowerCase();

/**
 * Por qué no se pudo ingresar. La respuesta es la misma exista o no el correo, para no revelar qué
 * cuentas hay (sección 3.1.3).
 */
export type SignInError =
  | { readonly code: "sign_in.invalid_credentials" }
  | { readonly code: "sign_in.throttled"; readonly retryAfterSeconds: number };
