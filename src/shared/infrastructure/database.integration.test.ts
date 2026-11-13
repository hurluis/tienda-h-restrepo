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

  it("tienda_app solo lee el catálogo, las fotos y los videos, y registra cotizaciones: nada en las tablas del panel", async () => {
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
      "product_images:SELECT",
      "product_photos:SELECT",
      "product_videos:SELECT",
      "products:SELECT",
      "quote_requests:INSERT",
      "variant_groups:SELECT",
    ]);
  });

  it("tienda_app no puede crear objetos y los pedidos ya no tienen tablas (ADR-0019)", async () => {
    const [row] = await sql<
      {
        create: boolean;
        usage: boolean;
        orders: string | null;
        order_lines: string | null;
        order_number_seq: string | null;
      }[]
    >`
      select has_schema_privilege('tienda_app', 'tienda', 'CREATE') as create,
        has_schema_privilege('tienda_app', 'tienda', 'USAGE') as usage,
        to_regclass('tienda.orders')::text as orders,
        to_regclass('tienda.order_lines')::text as order_lines,
        to_regclass('tienda.order_number_seq')::text as order_number_seq`;
    expect(row).toEqual({
      create: false,
      usage: true,
      orders: null,
      order_lines: null,
      order_number_seq: null,
    });
  });

  it("tienda_app escribe solo por las funciones del panel; require_admin es interna (ADR-0020)", async () => {
    const functions = await sql<
      { name: string; app: boolean; anon: boolean; authenticated: boolean }[]
    >`
      select p.proname as name,
        has_function_privilege('tienda_app', p.oid, 'EXECUTE') as app,
        has_function_privilege('anon', p.oid, 'EXECUTE') as anon,
        has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'tienda' order by 1`;
    const panelFunctions = [
      "admin_current",
      "admin_delete_variant_group",
      "admin_save_photo",
      "admin_save_products",
      "admin_save_variant_group",
      "admin_sign_in",
      "admin_sign_out",
    ];
    // La API de datos tampoco puede ejecutarlas: la migración les quita el permiso por defecto de `public`.
    expect(functions).toEqual([
      ...panelFunctions.map((name) => ({ name, app: true, anon: false, authenticated: false })),
      { name: "check_product_variant", app: false, anon: false, authenticated: false },
      { name: "check_variant_group_dimensions", app: false, anon: false, authenticated: false },
      { name: "require_admin", app: false, anon: false, authenticated: false },
      { name: "valid_variant_dimensions", app: false, anon: false, authenticated: false },
    ]);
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
    // Las del panel existen y tienen RLS: sin política, nadie distinto del dueño las ve.
    expect(tables.map((table) => table.name)).toEqual(
      expect.arrayContaining([
        "admin_sessions",
        "admin_sign_in_throttle",
        "admin_users",
        "product_photos",
        "secrets",
      ]),
    );
    const policies = await sql<{ name: string; command: string; roles: string[] }[]>`
      select tablename as name, cmd as command, roles from pg_policies
      where schemaname = 'tienda' order by 1, 2`;
    expect(
      policies.map((policy) => `${policy.name}:${policy.command}:${policy.roles.join()}`),
    ).toEqual([
      // Las tablas del panel niegan todo por escrito: solo las usan las funciones `security definer`.
      "admin_sessions:ALL:public",
      "admin_sign_in_throttle:ALL:public",
      "admin_users:ALL:public",
      "categories:SELECT:tienda_app",
      "product_images:SELECT:tienda_app",
      "product_photos:SELECT:tienda_app",
      "product_videos:SELECT:tienda_app",
      "products:SELECT:tienda_app",
      "quote_requests:INSERT:tienda_app",
      "secrets:ALL:public",
      "variant_groups:SELECT:tienda_app",
    ]);
  });
});
