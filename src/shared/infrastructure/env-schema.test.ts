import { describe, expect, it } from "vitest";

import { parseServerEnv } from "./env-schema";

const DATABASE =
  "postgresql://tienda_app.ref:clave-secreta@aws-0-us-east-1.pooler.supabase.com:6543/postgres";

describe("parseServerEnv en desarrollo", () => {
  it("usa localhost, permite WhatsApp vacío y funciona sin base de datos (memoria)", () => {
    expect(parseServerEnv({})).toEqual({
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      WHATSAPP_BUSINESS_NUMBER: "",
      DATABASE_URL: null,
      isProductionDeployment: false,
    });
    expect(parseServerEnv({ DATABASE_URL: "" }).DATABASE_URL).toBeNull();
  });

  it("acepta la URL de PostgreSQL", () => {
    expect(parseServerEnv({ DATABASE_URL: DATABASE }).DATABASE_URL).toBe(DATABASE);
  });

  it("rechaza una base de datos que no es PostgreSQL sin mostrar la clave", () => {
    const parse = () =>
      parseServerEnv({ DATABASE_URL: "https://tienda_app.ref:clave-secreta@supabase.co" });
    expect(parse).toThrow(/DATABASE_URL: DATABASE_URL debe ser la URL del pooler/);
    expect(parse).not.toThrow(/clave-secreta/);
  });

  it("normaliza la URL y acepta un número internacional", () => {
    expect(
      parseServerEnv({
        NEXT_PUBLIC_SITE_URL: "https://tienda.test/",
        WHATSAPP_BUSINESS_NUMBER: "573001234567",
      }),
    ).toMatchObject({
      NEXT_PUBLIC_SITE_URL: "https://tienda.test",
      WHATSAPP_BUSINESS_NUMBER: "573001234567",
    });
  });

  it("explica qué variable está mal", () => {
    expect(() =>
      parseServerEnv({ NEXT_PUBLIC_SITE_URL: "tienda", WHATSAPP_BUSINESS_NUMBER: "+57 300" }),
    ).toThrow(/NEXT_PUBLIC_SITE_URL[\s\S]*WHATSAPP_BUSINESS_NUMBER/);
  });
});

describe("parseServerEnv en un despliegue de producción", () => {
  it.each([{ VERCEL_ENV: "production" }, { APP_ENV: "production" }])(
    "con %o exige la URL, WhatsApp y la base de datos",
    (flag) => {
      expect(() => parseServerEnv(flag)).toThrow(
        /para producción[\s\S]*NEXT_PUBLIC_SITE_URL[\s\S]*WHATSAPP_BUSINESS_NUMBER[\s\S]*DATABASE_URL/,
      );
    },
  );

  it("no acepta el administrador de la base de datos, sin mostrar la clave", () => {
    const parse = () =>
      parseServerEnv({
        APP_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "https://tienda.test",
        WHATSAPP_BUSINESS_NUMBER: "573001234567",
        DATABASE_URL: DATABASE.replace("tienda_app", "postgres"),
      });
    expect(parse).toThrow(/DATABASE_URL: En producción DATABASE_URL debe usar el rol tienda_app/);
    expect(parse).not.toThrow(/clave-secreta/);
  });

  it("no acepta una URL sin https", () => {
    expect(() =>
      parseServerEnv({
        APP_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "http://tienda.test",
        WHATSAPP_BUSINESS_NUMBER: "573001234567",
        DATABASE_URL: DATABASE,
      }),
    ).toThrow(/https/);
  });

  it("acepta una configuración completa", () => {
    expect(
      parseServerEnv({
        VERCEL_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "https://tienda.test",
        WHATSAPP_BUSINESS_NUMBER: "573001234567",
        DATABASE_URL: DATABASE,
      }),
    ).toEqual({
      NEXT_PUBLIC_SITE_URL: "https://tienda.test",
      WHATSAPP_BUSINESS_NUMBER: "573001234567",
      DATABASE_URL: DATABASE,
      isProductionDeployment: true,
    });
  });

  it("las vistas previas de Vercel no son producción y usan su propia URL", () => {
    const env = parseServerEnv({ VERCEL_ENV: "preview", VERCEL_URL: "tienda-git-rama.vercel.app" });
    expect(env.isProductionDeployment).toBe(false);
    expect(env.NEXT_PUBLIC_SITE_URL).toBe("https://tienda-git-rama.vercel.app");
  });
});
