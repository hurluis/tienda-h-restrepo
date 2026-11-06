import { X509Certificate } from "node:crypto";

import { describe, expect, it } from "vitest";

import { createDatabase } from "./database";
import { SUPABASE_ROOT_CA } from "./supabase-ca";

const DAY_MS = 24 * 60 * 60 * 1000;
// Huella del archivo `prod-ca-2021.crt` que publica Supabase (comprobada contra el pooler real).
const SUPABASE_ROOT_CA_FINGERPRINT =
  "80:70:25:AD:50:D4:ED:21:9D:2C:9C:7D:29:9C:00:4F:82:4E:B0:0C:F7:F6:5A:FE:F6:07:D0:7B:72:E6:CA:FA";
const EXAMPLE_URL =
  "postgresql://tienda_app.ref:clave@aws-0-us-east-1.pooler.supabase.com:6543/postgres";

// postgres.js no declara `options` en sus tipos, pero es donde deja las opciones ya resueltas.
function resolvedOptions(url: string) {
  const sql = createDatabase(url);
  // Nada se conecta hasta la primera consulta: solo se leen las opciones y se descarta el cliente.
  void sql.end();
  return (sql as unknown as { options: { ssl: unknown; prepare: boolean; max_pipeline: number } })
    .options;
}

describe("createDatabase", () => {
  it("valida el certificado del servidor contra la raíz de Supabase", () => {
    expect(resolvedOptions(EXAMPLE_URL).ssl).toEqual({
      ca: SUPABASE_ROOT_CA,
      rejectUnauthorized: true,
    });
  });

  it("una URL con ?sslmode=require no puede rebajar la validación", () => {
    expect(resolvedOptions(`${EXAMPLE_URL}?sslmode=require`).ssl).toEqual({
      ca: SUPABASE_ROOT_CA,
      rejectUnauthorized: true,
    });
  });

  it("mantiene las opciones del pooler en modo transacción", () => {
    const options = resolvedOptions(EXAMPLE_URL);
    expect(options.prepare).toBe(false);
    expect(options.max_pipeline).toBe(0);
  });
});

describe("SUPABASE_ROOT_CA", () => {
  it("es un único certificado PEM bien formado", () => {
    expect(SUPABASE_ROOT_CA.match(/-----BEGIN CERTIFICATE-----/g)).toHaveLength(1);
    expect(SUPABASE_ROOT_CA.trim().startsWith("-----BEGIN CERTIFICATE-----")).toBe(true);
    expect(SUPABASE_ROOT_CA.trim().endsWith("-----END CERTIFICATE-----")).toBe(true);
  });

  it("es la raíz de Supabase que se comprobó (huella y autoridad)", () => {
    const certificate = new X509Certificate(SUPABASE_ROOT_CA);
    expect(certificate.fingerprint256).toBe(SUPABASE_ROOT_CA_FINGERPRINT);
    expect(certificate.subject).toContain("CN=Supabase Root 2021 CA");
    expect(certificate.ca).toBe(true);
    // Raíz autofirmada: es ella misma quien se valida.
    expect(certificate.verify(certificate.publicKey)).toBe(true);
  });

  it("no está vencido y avisa 90 días antes de vencer (ver la nota en supabase-ca.ts)", () => {
    const expiresAt = new Date(new X509Certificate(SUPABASE_ROOT_CA).validTo).getTime();
    expect(expiresAt - Date.now()).toBeGreaterThan(90 * DAY_MS);
  });
});
