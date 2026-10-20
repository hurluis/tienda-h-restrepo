import { describe, expect, it, vi } from "vitest";

import { err, ok } from "@/shared/kernel";

import { A_TOKEN, authenticatorStub } from "../../testing/admin-authenticator-stub";

import { makeSignIn } from "./sign-in";

const input = {
  email: "duena@tienda.test",
  password: "una-clave-larga-y-unica",
  client: "1.2.3.4",
};
const INVALID = { ok: false, error: { code: "sign_in.invalid_credentials" } };

describe("signIn (sección 3.1)", () => {
  it("entrega el intento con el correo normalizado y devuelve el token de la sesión", async () => {
    const authenticator = authenticatorStub({ signIn: vi.fn(async () => ok(A_TOKEN)) });
    const signIn = makeSignIn({ authenticator });
    expect(await signIn({ ...input, email: "  Duena@Tienda.TEST ", client: " 1.2.3.4 " })).toEqual({
      ok: true,
      value: A_TOKEN,
    });
    expect(authenticator.signIn).toHaveBeenCalledWith(input);
  });

  it("la contraseña llega tal cual: los espacios también cuentan", async () => {
    const authenticator = authenticatorStub();
    await makeSignIn({ authenticator })({ ...input, password: " clave con espacios " });
    expect(authenticator.signIn).toHaveBeenCalledWith({
      ...input,
      password: " clave con espacios ",
    });
  });

  it.each([
    ["el correo vacío", { email: "" }],
    ["el correo con solo espacios", { email: "   " }],
    ["la contraseña vacía", { password: "" }],
    ["un correo de más de 254 caracteres", { email: `${"a".repeat(245)}@tienda.co` }],
    ["una contraseña de más de 256 caracteres", { password: "x".repeat(257) }],
  ])("rechaza %s sin consultar: no gasta intentos de nadie", async (_case, change) => {
    const authenticator = authenticatorStub();
    expect(await makeSignIn({ authenticator })({ ...input, ...change })).toEqual(INVALID);
    expect(authenticator.signIn).not.toHaveBeenCalled();
  });

  it("acepta los topes justos", async () => {
    const authenticator = authenticatorStub();
    const email = `${"a".repeat(244)}@tienda.co`;
    await makeSignIn({ authenticator })({ ...input, email, password: "x".repeat(256) });
    expect(authenticator.signIn).toHaveBeenCalledWith({
      ...input,
      email,
      password: "x".repeat(256),
    });
  });

  it("recorta un origen enorme antes de enviarlo a la base", async () => {
    const authenticator = authenticatorStub();
    await makeSignIn({ authenticator })({ ...input, client: "9".repeat(5_000) });
    expect(authenticator.signIn).toHaveBeenCalledWith({ ...input, client: "9".repeat(64) });
  });

  it("devuelve el bloqueo del autenticador con los segundos que faltan", async () => {
    const throttled = err({ code: "sign_in.throttled" as const, retryAfterSeconds: 120 });
    const authenticator = authenticatorStub({ signIn: vi.fn(async () => throttled) });
    expect(await makeSignIn({ authenticator })(input)).toEqual(throttled);
  });
});
