import "server-only";

import { parseServerEnv, type ServerEnv } from "./env-schema";

export type { ServerEnv } from "./env-schema";

let cached: ServerEnv | undefined;

/**
 * Variables de entorno validadas. Se validan al arrancar el servidor (`src/instrumentation.ts`)
 * y al compilar (el layout las usa), así que una configuración inválida nunca llega a atender visitas.
 */
export function serverEnv(): ServerEnv {
  cached ??= parseServerEnv(process.env);
  return cached;
}
