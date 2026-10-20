import { describe, expect, it, vi } from "vitest";

import { A_TOKEN, anAdmin, authenticatorStub } from "../../testing/admin-authenticator-stub";

import { makeFindCurrentAdmin } from "./find-current-admin";

describe("findCurrentAdmin (sección 3.1.5)", () => {
  it("con una sesión vigente devuelve el administrador como objeto plano", async () => {
    const authenticator = authenticatorStub({ findAdmin: vi.fn(async () => anAdmin()) });
    expect(await makeFindCurrentAdmin({ authenticator })(A_TOKEN)).toStrictEqual({
      id: "6f1c2c1e-5d0e-4b8e-9a35-0d4f1f3f8a10",
      email: "duena@tienda.test",
      name: "Dueña de prueba",
      role: "owner",
    });
    expect(authenticator.findAdmin).toHaveBeenCalledWith(A_TOKEN);
  });

  it("si la sesión venció o no existe, no hay administrador", async () => {
    const authenticator = authenticatorStub();
    expect(await makeFindCurrentAdmin({ authenticator })(A_TOKEN)).toBeNull();
  });

  it.each([undefined, null, "", "abc", A_TOKEN.toUpperCase()])(
    "con la cookie %o no consulta: ninguna sesión tiene ese token",
    async (token) => {
      const authenticator = authenticatorStub();
      expect(await makeFindCurrentAdmin({ authenticator })(token)).toBeNull();
      expect(authenticator.findAdmin).not.toHaveBeenCalled();
    },
  );
});
