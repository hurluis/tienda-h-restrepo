import type { Instrumentation } from "next";

/**
 * Se ejecuta una vez al arrancar el servidor. Valida la configuración para fallar de inmediato,
 * con un mensaje claro, en lugar de hacerlo en la primera visita.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { serverEnv } = await import("@/shared/infrastructure/env");
    serverEnv();
  }
}

/**
 * Registro de errores del servidor. El `digest` es el mismo que ve `error.tsx`, para encontrar el
 * error de una persona en los registros. Cuando haya un servicio de monitoreo, se envía desde aquí.
 */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : undefined;
  console.error("Error en el servidor", {
    digest,
    message: error instanceof Error ? error.message : String(error),
    method: request.method,
    path: request.path,
    route: context.routePath,
    kind: context.routeType,
  });
};
