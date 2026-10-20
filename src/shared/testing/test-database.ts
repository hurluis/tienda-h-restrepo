import type { Sql } from "postgres";

import { createDatabase } from "../infrastructure/database";

/**
 * Base de pruebas de integración (`tienda_pruebas`), rehecha con las migraciones en cada corrida por
 * `vitest.setup.integration.ts`. Sin DATABASE_URL_TEST, las pruebas que la usan se omiten.
 */
const TEST_DATABASE_URL = process.env.DATABASE_URL_TEST ?? "";
export const hasTestDatabase = TEST_DATABASE_URL !== "";

let shared: Sql | undefined;

/** Un cliente (con su grupo de conexiones) por archivo de pruebas; se cierra en `afterAll`. */
export function testDatabase(): Sql {
  shared ??= createDatabase(TEST_DATABASE_URL);
  return shared;
}

export async function closeTestDatabase(): Promise<void> {
  await shared?.end();
  shared = undefined;
}
