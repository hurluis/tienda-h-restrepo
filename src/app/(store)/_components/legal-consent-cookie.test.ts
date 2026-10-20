import { describe, expect, it } from "vitest";

import {
  hasAcceptedVersions,
  LEGAL_CONSENT_COOKIE,
  legalConsentValue,
} from "./legal-consent-cookie";

const current = { terms: "2026-10-19", privacy: "2026-10-19" };
const cookie = (value: string) => `carrito=%5B%5D; ${LEGAL_CONSENT_COOKIE}=${value}; otra=1`;

describe("aceptación de los Términos y la Política de privacidad", () => {
  it("reconoce la aceptación de las versiones vigentes entre otras cookies", () => {
    expect(hasAcceptedVersions(cookie(legalConsentValue(current)), current)).toBe(true);
  });

  it.each([
    ["sin cookie", "carrito=%5B%5D"],
    [
      "con los Términos en otra versión",
      cookie(legalConsentValue({ ...current, terms: "2026-01-01" })),
    ],
    [
      "con la Política en otra versión",
      cookie(legalConsentValue({ ...current, privacy: "2026-01-01" })),
    ],
    ["con una cookie dañada", cookie("%7Bno-es-json")],
    ["con un valor que no es un objeto", cookie(encodeURIComponent("null"))],
  ])("vuelve a preguntar %s", (_label, cookies) => {
    expect(hasAcceptedVersions(cookies, current)).toBe(false);
  });
});
