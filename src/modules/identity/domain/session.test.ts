import { describe, expect, it } from "vitest";

import {
  isSessionActive,
  parseSessionToken,
  sessionExpiresAt,
  sessionTokenFromBytes,
} from "./session";

const TOKEN = "0123456789abcdef".repeat(4);

describe("parseSessionToken", () => {
  it("acepta 64 caracteres hexadecimales en minúscula", () => {
    expect(parseSessionToken(TOKEN)).toBe(TOKEN);
  });

  it.each([undefined, null, "", TOKEN.toUpperCase(), TOKEN.slice(1), `${TOKEN}0`, `${TOKEN} `])(
    "rechaza %o sin consultar nada",
    (value) => {
      expect(parseSessionToken(value)).toBeNull();
    },
  );
});

describe("sessionTokenFromBytes", () => {
  it("convierte 32 bytes en 64 caracteres hexadecimales válidos", () => {
    const bytes = Uint8Array.from({ length: 32 }, (_, index) => index * 8);
    const token = sessionTokenFromBytes(bytes);
    expect(token).toBe("0008101820283038404850586068707880889098a0a8b0b8c0c8d0d8e0e8f0f8");
    expect(parseSessionToken(token)).toBe(token);
  });

  it("no acepta menos azar del acordado", () => {
    expect(() => sessionTokenFromBytes(new Uint8Array(16))).toThrow(RangeError);
  });
});

describe("isSessionActive (sección 3.1.6)", () => {
  const openedAt = new Date("2026-10-20T08:00:00Z");
  const at = (hours: number) => new Date(openedAt.getTime() + hours * 3_600_000);
  const session = { expiresAt: sessionExpiresAt(openedAt), lastSeenAt: openedAt };

  it("vence a las 12 horas de abierta", () => {
    expect(session.expiresAt).toEqual(at(12));
  });

  it("vence tras 2 horas sin uso, no antes", () => {
    expect(isSessionActive(session, at(1.99))).toBe(true);
    expect(isSessionActive(session, at(2))).toBe(false);
  });

  it("usarla la mantiene, pero no más allá de las 12 horas", () => {
    expect(isSessionActive({ ...session, lastSeenAt: at(11) }, at(11.99))).toBe(true);
    expect(isSessionActive({ ...session, lastSeenAt: at(11.5) }, at(12))).toBe(false);
  });
});
