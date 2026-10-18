/**
 * Resultado de una operación que puede fallar por una regla de negocio.
 *
 * Los errores esperados (datos inválidos, producto agotado) se devuelven como `err`.
 * Las excepciones quedan para fallos inesperados (errores de programación, infraestructura caída).
 */
export type Result<T, E> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });

export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

/**
 * Extrae el valor o lanza. Solo para datos conocidos de antemano (semillas, pruebas);
 * el código de negocio debe tratar el error con `if (!result.ok)`.
 */
export function unwrap<T, E>(result: Result<T, E>): T {
  if (result.ok) return result.value;
  throw new Error(`Se esperaba un resultado correcto: ${JSON.stringify(result.error)}`);
}
