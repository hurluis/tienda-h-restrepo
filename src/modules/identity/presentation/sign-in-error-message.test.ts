import { describe, expect, it } from "vitest";

import { signInErrorMessage } from "./sign-in-error-message";

describe("signInErrorMessage", () => {
  it("no dice cuál de los dos datos está mal", () => {
    expect(signInErrorMessage({ code: "sign_in.invalid_credentials" })).toBe(
      "Correo o contraseña incorrectos. Revísalos e inténtalo de nuevo.",
    );
  });

  it.each([
    [1, "Espera un minuto"],
    [60, "Espera un minuto"],
    [61, "Espera 2 minutos"],
    [1_800, "Espera 30 minutos"],
    [3_600, "Espera 60 minutos"],
  ])("con %i segundos de bloqueo dice «%s», redondeando hacia arriba", (seconds, wait) => {
    expect(signInErrorMessage({ code: "sign_in.throttled", retryAfterSeconds: seconds })).toBe(
      `Demasiados intentos. ${wait} e inténtalo de nuevo.`,
    );
  });

  it("si no se pudo verificar, invita a reintentar", () => {
    expect(signInErrorMessage({ code: "sign_in.unavailable" })).toMatch(/de nuevo en un momento/);
  });
});
