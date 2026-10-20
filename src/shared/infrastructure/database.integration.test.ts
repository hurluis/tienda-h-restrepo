import { afterAll, describe, expect, it } from "vitest";

import { closeTestDatabase, hasTestDatabase, testDatabase } from "../testing/test-database";

/*
 * Verifica lo que dejan las migraciones en cuanto a acceso (ADR-0018): el rol de la tienda tiene el
 * mínimo privilegio y la API de datos de Supabase no ve el esquema. La base de pruebas se arma con las
 * mismas migraciones que producción.
 */
describe.skipIf(!hasTestDatabase)("acceso al esquema tienda (migraciones)", () => {
  const sql = testDatabase();
  afterAll(closeTestDatabase);

  it("tienda_app solo lee el catálogo y registra pedidos, líneas y cotizaciones", async () => {
    const granted = await sql<{ name: string; privilege: string }[]>`
      select c.relname as name, p.privilege
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      cross join unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES',
        'TRIGGER']) as p(privilege)
      where n.nspname = 'tienda' and c.relkind = 'r'
        and has_table_privilege('tienda_app', c.oid, p.privilege)
      order by 1, 2`;
    expect(granted.map((row) => `${row.name}:${row.privilege}`)).toEqual([
      "categories:SELECT",
      "order_lines:INSERT",
      "orders:INSERT",
      "product_images:SELECT",
      "products:SELECT",
      "quote_requests:INSERT",
    ]);
  });

  it("tienda_app usa la secuencia del número de pedido pero no puede reiniciarla ni crear objetos", async () => {
    const [row] = await sql<
      { nextval: boolean; setval: boolean; create: boolean; usage: boolean }[]
    >`
      select has_sequence_privilege('tienda_app', 'tienda.order_number_seq', 'USAGE') as nextval,
        has_sequence_privilege('tienda_app', 'tienda.order_number_seq', 'UPDATE') as setval,
        has_schema_privilege('tienda_app', 'tienda', 'CREATE') as create,
        has_schema_privilege('tienda_app', 'tienda', 'USAGE') as usage`;
    expect(row).toEqual({ nextval: true, setval: false, create: false, usage: true });
  });

  it("anon y authenticated (API de datos de Supabase) no ven el esquema", async () => {
    const rows = await sql<{ role: string; usage: boolean }[]>`
      select role, has_schema_privilege(role, 'tienda', 'USAGE') as usage
      from unnest(array['anon', 'authenticated']) as role`;
    expect(rows).toEqual([
      { role: "anon", usage: false },
      { role: "authenticated", usage: false },
    ]);
  });

  it("todas las tablas tienen RLS y políticas explícitas solo para tienda_app", async () => {
    const tables = await sql<{ name: string; rls: boolean }[]>`
      select c.relname as name, c.relrowsecurity as rls
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'tienda' and c.relkind = 'r' order by 1`;
    expect(tables.every((table) => table.rls)).toBe(true);
    const policies = await sql<{ name: string; command: string; roles: string[] }[]>`
      select tablename as name, cmd as command, roles from pg_policies
      where schemaname = 'tienda' order by 1, 2`;
    expect(
      policies.map((policy) => `${policy.name}:${policy.command}:${policy.roles.join()}`),
    ).toEqual([
      "categories:SELECT:tienda_app",
      "order_lines:INSERT:tienda_app",
      "orders:INSERT:tienda_app",
      "product_images:SELECT:tienda_app",
      "products:SELECT:tienda_app",
      "quote_requests:INSERT:tienda_app",
    ]);
  });
});
