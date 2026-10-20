import type { SignInError } from "../domain";

/** Por qué no se pudo ingresar. `sign_in.unavailable`: no se pudo verificar (la base no respondió). */
export type SignInFormError = SignInError | { readonly code: "sign_in.unavailable" };

export interface SignInFormState {
  readonly error: SignInFormError | null;
  /** El correo escrito, para no borrarlo tras un intento fallido. La contraseña nunca vuelve. */
  readonly email: string;
}

export const IDLE_SIGN_IN_STATE: SignInFormState = { error: null, email: "" };

/** Server Action del ingreso: recibe `email` y `password`; si abre la sesión, redirige. */
export type SignInFormAction = (
  state: SignInFormState,
  formData: FormData,
) => Promise<SignInFormState>;
