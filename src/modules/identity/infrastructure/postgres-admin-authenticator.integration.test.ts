import { createHash } from "node:crypto";

import { afterAll, describe, expect, it } from "vitest";

import { unwrap } from "@/shared/kernel";
import { closeTestDatabase, hasTestDatabase, testDatabase } from "@/shared/testing/test-database";

import {
  describeAdminAuthenticatorContract,
  TEST_ADMIN,
  type TestAdminAccount,
} from "../testing/admin-authenticator.contract";

import { createPostgresAdminAuthenticator } from "./postgres-admin-authenticator";

const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");

describe.skipIf(!hasTestDatabase)("ingreso al panel en PostgreSQL (tienda_pruebas)", () => {
  const sql = testDatabase();
  afterAll(closeTestDatabase);

  /** Deja solo la cuenta de la prueba, sin sesiones ni contadores de intentos. */
  async function resetAccounts(account: TestAdminAccount) {
    await sql`truncate tienda.admin_sessions, tienda.admin_sign_in_throttle, tienda.admin_users`;
    // bcrypt con el costo mínimo (4) para que la prueba sea rápida; las cuentas reales usan 12.
    await sql`
      insert into tienda.admin_users (email, name, role, password_hash)
      values (${account.email}, ${account.name}, ${account.role},
        extensions.crypt(${account.password}, extensions.gen_salt('bf', 4)))`;
    return createPostgresAdminAuthenticator(sql);
  }

  describeAdminAuthenticatorContract("postgres", async (account) => ({
    authenticator: await resetAccounts(account),
    // `now()` no se puede adelantar: se corren hacia atrás las horas guardadas, que es lo mismo.
    travel: async (seconds) => {
      const shift = sql`make_interval(secs => ${seconds})`;
      await sql`
        update tienda.admin_sessions set created_at = created_at - ${shift},
          last_seen_at = last_seen_at - ${shift}, expires_at = expires_at - ${shift}`;
      await sql`
        update tienda.admin_sign_in_throttle set last_failure_at = last_failure_at - ${shift},
          locked_until = locked_until - ${shift}`;
    },
  }));

  it("la base guarda solo el sha256 del token", async () => {
    const authenticator = await resetAccounts(TEST_ADMIN);
    const token = unwrap(
      await authenticator.signIn({
        email: TEST_ADMIN.email,
        password: TEST_ADMIN.password,
        client: "",
      }),
    );
    const rows = await sql<{ token_hash: Buffer }[]>`select token_hash from tienda.admin_sessions`;
    expect(rows.map((row) => row.token_hash.toString("hex"))).toEqual([sha256(token)]);
  });

  it("los contadores de intentos no guardan el correo ni el origen, ni un hash sin sal", async () => {
    const authenticator = await resetAccounts(TEST_ADMIN);
    const client = "203.0.113.10";
    await authenticator.signIn({ email: TEST_ADMIN.email, password: "equivocada", client });
    const keys = (await sql<{ key: Buffer }[]>`select key from tienda.admin_sign_in_throttle`).map(
      (row) => row.key.toString("hex"),
    );
    expect(keys).toHaveLength(2);
    expect(keys).not.toContain(sha256(`pair:${TEST_ADMIN.email}:${client}`));
    expect(keys).not.toContain(sha256(`client:${client}`));
  });
});
