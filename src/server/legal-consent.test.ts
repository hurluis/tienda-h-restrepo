import { describe, expect, it, vi } from "vitest";

import {
  CURRENT_LEGAL_VERSIONS,
  LEGAL_CONSENT_COOKIE,
  legalConsentValue,
} from "@/shared/ui/legal-consent-cookie";

let value: string | undefined;
const get = vi.fn(() => (value === undefined ? undefined : { value }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get }) }));

const { readLegalConsent } = await import("./legal-consent");

describe("lectura de la aceptación legal en el servidor", () => {
  it.each([
    undefined,
    "no-es-json",
    "null",
    JSON.stringify({ terminos: "2020-01-01", privacidad: CURRENT_LEGAL_VERSIONS.privacy }),
    JSON.stringify({ terminos: CURRENT_LEGAL_VERSIONS.terms, privacidad: "2020-01-01" }),
    legalConsentValue(CURRENT_LEGAL_VERSIONS),
    JSON.stringify({
      terminos: "%32" + CURRENT_LEGAL_VERSIONS.terms.slice(1),
      privacidad: CURRENT_LEGAL_VERSIONS.privacy,
    }),
  ])("rechaza la cookie ausente, vieja, dañada o con doble codificación: %j", async (raw) => {
    value = raw;
    expect(await readLegalConsent()).toBe(false);
    expect(get).toHaveBeenCalledWith(LEGAL_CONSENT_COOKIE);
  });

  it("acepta el valor vigente ya decodificado por cookies()", async () => {
    value = decodeURIComponent(legalConsentValue(CURRENT_LEGAL_VERSIONS));
    expect(await readLegalConsent()).toBe(true);
  });
});
