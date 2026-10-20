import { inspect } from "node:util";

import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";

import { sessionTokenFromBytes } from "../domain";

import { createPostgresAdminAuthenticator } from "./postgres-admin-authenticator";

const PASSWORD = "contraseña-del-panel-123";
const TOKEN = sessionTokenFromBytes(new Uint8Array(32).fill(0xcd));

// Nada escucha en el puerto 9 de esta máquina: la conexión se rechaza de inmediato, sin red ni base.
const sql = postgres("postgresql://tienda_app:clave-de-la-base@127.0.0.1:9/postgres", {
  connect_timeout: 2,
  max: 1,
});
afterAll(() => sql.end());

/** Todo lo que un registro podría llegar a mostrar del error, también sus propiedades ocultas. */
async function failureOf(operation: Promise<unknown>): Promise<string> {
  const error = await operation.then(
    () => {
      throw new Error("Se esperaba que fallara la conexión");
    },
    (reason: unknown) => reason,
  );
  expect(error).toBeInstanceOf(Error);
  return inspect(error, { showHidden: true, depth: 10 });
}

describe("autenticador en PostgreSQL con la base caída", () => {
  const authenticator = createPostgresAdminAuthenticator(sql);

  it("el error del ingreso sube con la función y el código, sin la contraseña", async () => {
    const shown = await failureOf(
      authenticator.signIn({ email: "duena@tienda.test", password: PASSWORD, client: "1.2.3.4" }),
    );
    expect(shown).toMatch(/Falló tienda\.admin_sign_in en la base de datos \(ECONNREFUSED\)/);
    expect(shown).not.toContain(PASSWORD);
    expect(shown).not.toContain("clave-de-la-base");
  });

  it("los errores de la sesión no muestran el token", async () => {
    for (const run of [() => authenticator.findAdmin(TOKEN), () => authenticator.signOut(TOKEN)]) {
      const shown = await failureOf(run());
      expect(shown).toMatch(/tienda\.admin_(current|sign_out).*ECONNREFUSED/);
      expect(shown).not.toContain(TOKEN);
    }
  });
});
