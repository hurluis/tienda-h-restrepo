import { readdir, readFile } from "node:fs/promises";

import { loadEnv } from "vite";

import { createDatabase } from "./src/shared/infrastructure/database";

/** Nombre de la base de pruebas: es la única que se puede vaciar (ver docs/architecture/testing.md). */
const TEST_DATABASE = "tienda_pruebas";
const TEST_ROLE = "tienda_test";
const MIGRATIONS = "supabase/migrations";

/**
 * Antes de las pruebas de integración, rehace el esquema `tienda` de la base de pruebas con las mismas
 * migraciones de Supabase, en orden. Sin DATABASE_URL_TEST no hace nada y las pruebas se omiten.
 */
export async function setup() {
  const url =
    process.env.DATABASE_URL_TEST ||
    loadEnv("test", process.cwd(), "DATABASE_URL_TEST").DATABASE_URL_TEST;
  if (!url) return;
  const sql = createDatabase(url);
  try {
    const [row] = await sql<{ database: string; user: string; admin: boolean }[]>`
      select current_database() as database, current_user as user,
        (rolsuper or rolbypassrls or rolcreaterole) as admin
      from pg_roles where rolname = current_user`;
    // Protección: solo el rol de pruebas, sin privilegios de administrador, sobre la base de pruebas.
    // Nunca se borra el esquema de otra base (por ejemplo, la de producción).
    if (row?.database !== TEST_DATABASE || row.user !== TEST_ROLE || row.admin) {
      throw new Error(
        `DATABASE_URL_TEST debe usar el rol "${TEST_ROLE}" sobre la base "${TEST_DATABASE}".`,
      );
    }
    await sql`drop schema if exists tienda cascade`;
    const files = (await readdir(MIGRATIONS)).filter((file) => file.endsWith(".sql")).sort();
    for (const file of files)
      await sql.unsafe(await readFile(`${MIGRATIONS}/${file}`, "utf8")).simple();
  } finally {
    await sql.end();
  }
}
