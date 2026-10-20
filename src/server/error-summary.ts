/** Lo que se registra de una falla de la base de datos o de la red. */
export interface ErrorSummary {
  readonly name: string;
  readonly code: string | null;
  readonly message: string;
}

/**
 * Solo el tipo, el código y el mensaje. postgres.js adjunta al error los parámetros de la consulta (en el
 * panel, el token de la sesión o la contraseña), y un registro con el error completo los mostraría.
 */
export function errorSummary(error: unknown): ErrorSummary {
  if (!(error instanceof Error)) return { name: "Error", code: null, message: String(error) };
  const code = "code" in error && typeof error.code === "string" ? error.code : null;
  return { name: error.name, code, message: error.message };
}
