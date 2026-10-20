import { describe, expect, it } from "vitest";

import { A_TOKEN, authenticatorStub } from "../../testing/admin-authenticator-stub";

import { makeSignOut } from "./sign-out";

describe("signOut", () => {
  it("cierra la sesión del token", async () => {
    const authenticator = authenticatorStub();
    await makeSignOut({ authenticator })(A_TOKEN);
    expect(authenticator.signOut).toHaveBeenCalledWith(A_TOKEN);
  });

  it("sin cookie o con un token mal formado no hay nada que cerrar", async () => {
    const authenticator = authenticatorStub();
    await makeSignOut({ authenticator })(undefined);
    await makeSignOut({ authenticator })("no-es-un-token");
    expect(authenticator.signOut).not.toHaveBeenCalled();
  });
});
