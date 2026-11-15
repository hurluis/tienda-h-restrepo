import { describe, expect, it } from "vitest";

import { parseServerEnv } from "./env-schema";

const DATABASE =
  "postgresql://tienda_app.ref:clave-secreta@aws-0-us-east-1.pooler.supabase.com:6543/postgres";
const DEMO = { email: "demo@tienda.test", password: "clave-de-demostracion-larga" };

describe("parseServerEnv en desarrollo", () => {
  it("usa localhost, permite WhatsApp vacío y funciona sin base de datos (memoria)", () => {
    expect(parseServerEnv({})).toEqual({
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      WHATSAPP_BUSINESS_NUMBER: "",
      DATABASE_URL: null,
      isProductionDeployment: false,
      panelDemoAccount: null,
      supabaseServiceRoleKey: null,
      indexNowKey: null,
      searchServices: {
        gaMeasurementId: null,
        googleSiteVerification: null,
        bingSiteVerification: null,
      },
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

describe("parseServerEnv: cuenta de demostración del panel", () => {
  const demo = { PANEL_DEMO_EMAIL: DEMO.email, PANEL_DEMO_PASSWORD: DEMO.password };

  it("sin base de datos, con correo y contraseña, el panel ingresa con esa cuenta en memoria", () => {
    expect(parseServerEnv(demo)).toMatchObject({ DATABASE_URL: null, panelDemoAccount: DEMO });
  });

  it("vacías cuentan como no definidas", () => {
    expect(
      parseServerEnv({ PANEL_DEMO_EMAIL: "", PANEL_DEMO_PASSWORD: "" }).panelDemoAccount,
    ).toBeNull();
  });

  it.each([{ PANEL_DEMO_EMAIL: DEMO.email }, { PANEL_DEMO_PASSWORD: DEMO.password }])(
    "con solo una de las dos (%o) explica que van juntas, sin mostrar la contraseña",
    (partial) => {
      const parse = () => parseServerEnv(partial);
      expect(parse).toThrow(
        /PANEL_DEMO_PASSWORD: Define PANEL_DEMO_EMAIL y PANEL_DEMO_PASSWORD juntas/,
      );
      expect(parse).not.toThrow(DEMO.password);
    },
  );

  it("exige una contraseña de 16 caracteres o más, sin repetirla", () => {
    const parse = () => parseServerEnv({ ...demo, PANEL_DEMO_PASSWORD: "corta-de-15-car" });
    expect(parse).toThrow(
      /PANEL_DEMO_PASSWORD: PANEL_DEMO_PASSWORD debe tener 16 caracteres o más/,
    );
    expect(parse).not.toThrow("corta-de-15-car");
    expect(
      parseServerEnv({ ...demo, PANEL_DEMO_PASSWORD: "x".repeat(16) }).panelDemoAccount,
    ).toEqual({ email: DEMO.email, password: "x".repeat(16) });
  });

  it("rechaza un correo que no lo es", () => {
    expect(() => parseServerEnv({ ...demo, PANEL_DEMO_EMAIL: "demo" })).toThrow(
      /PANEL_DEMO_EMAIL: PANEL_DEMO_EMAIL debe ser un correo/,
    );
  });

  it("con DATABASE_URL no se acepta: se ingresa con las cuentas reales", () => {
    const parse = () => parseServerEnv({ ...demo, DATABASE_URL: DATABASE });
    expect(parse).toThrow(
      /PANEL_DEMO_EMAIL: PANEL_DEMO_EMAIL y PANEL_DEMO_PASSWORD solo sirven sin DATABASE_URL/,
    );
    expect(parse).not.toThrow(DEMO.password);
    expect(parse).not.toThrow(/clave-secreta/);
  });

  it("con base de datos y sin cuenta de demostración, no hay cuenta de demostración", () => {
    expect(parseServerEnv({ DATABASE_URL: DATABASE })).toMatchObject({
      DATABASE_URL: DATABASE,
      panelDemoAccount: null,
    });
  });
});

describe("parseServerEnv: clave de servicio de Supabase (subida de videos, ADR-0023)", () => {
  const KEY = "sb_secret_clave-de-servicio-de-prueba-0123456789";
  const production = {
    VERCEL_ENV: "production",
    NEXT_PUBLIC_SITE_URL: "https://tienda.test",
    WHATSAPP_BUSINESS_NUMBER: "573001234567",
    DATABASE_URL: DATABASE,
  };

  it("es opcional: sin ella, o vacía, la subida de archivos no está disponible", () => {
    expect(parseServerEnv({}).supabaseServiceRoleKey).toBeNull();
    expect(parseServerEnv({ SUPABASE_SERVICE_ROLE_KEY: "" }).supabaseServiceRoleKey).toBeNull();
    expect(parseServerEnv(production).supabaseServiceRoleKey).toBeNull();
  });

  it("la acepta en desarrollo y en producción, sin los espacios de los extremos", () => {
    expect(parseServerEnv({ SUPABASE_SERVICE_ROLE_KEY: ` ${KEY}\n` }).supabaseServiceRoleKey).toBe(
      KEY,
    );
    expect(
      parseServerEnv({ ...production, SUPABASE_SERVICE_ROLE_KEY: KEY }).supabaseServiceRoleKey,
    ).toBe(KEY);
  });

  it.each(["demasiado-corta", "con espacios en el medio de la clave larga", `${KEY}\n${KEY}`])(
    "rechaza una clave mal pegada (%j) sin repetirla",
    (value) => {
      const parse = () => parseServerEnv({ SUPABASE_SERVICE_ROLE_KEY: value });
      expect(parse).toThrow(
        /SUPABASE_SERVICE_ROLE_KEY: SUPABASE_SERVICE_ROLE_KEY debe ser la clave/,
      );
      expect(parse).not.toThrow(/sb_secret_|demasiado-corta|con espacios/);
    },
  );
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
      panelDemoAccount: null,
      supabaseServiceRoleKey: null,
      indexNowKey: null,
      searchServices: {
        gaMeasurementId: null,
        googleSiteVerification: null,
        bingSiteVerification: null,
      },
    });
  });

  it.each(["PANEL_DEMO_EMAIL", "PANEL_DEMO_PASSWORD"])(
    "no acepta %s: el panel ingresa con las cuentas de la base de datos",
    (variable) => {
      const parse = () =>
        parseServerEnv({
          APP_ENV: "production",
          NEXT_PUBLIC_SITE_URL: "https://tienda.test",
          WHATSAPP_BUSINESS_NUMBER: "573001234567",
          DATABASE_URL: DATABASE,
          [variable]: DEMO.password,
        });
      expect(parse).toThrow(new RegExp(`${variable}: ${variable} no se permite en producción`));
      expect(parse).not.toThrow(DEMO.password);
    },
  );

  it("las vistas previas de Vercel no son producción y usan su propia URL", () => {
    const env = parseServerEnv({ VERCEL_ENV: "preview", VERCEL_URL: "tienda-git-rama.vercel.app" });
    expect(env.isProductionDeployment).toBe(false);
    expect(env.NEXT_PUBLIC_SITE_URL).toBe("https://tienda-git-rama.vercel.app");
  });
});

describe("parseServerEnv: IndexNow", () => {
  it("sin clave o vacía no activa avisos", () => {
    expect(parseServerEnv({}).indexNowKey).toBeNull();
    expect(parseServerEnv({ INDEXNOW_KEY: "" }).indexNowKey).toBeNull();
  });

  it.each(["Abc-1234", "a".repeat(128)])("acepta las claves del protocolo", (key) => {
    expect(parseServerEnv({ INDEXNOW_KEY: key }).indexNowKey).toBe(key);
    expect(
      parseServerEnv({
        APP_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "https://tienda.test",
        WHATSAPP_BUSINESS_NUMBER: "573001234567",
        DATABASE_URL: DATABASE,
        INDEXNOW_KEY: key,
      }).indexNowKey,
    ).toBe(key);
  });

  it.each(["short", "a".repeat(129), "abcdef_123", " abc12345", "abc12345\n", "ábc12345"])(
    "rechaza una clave inválida sin repetirla",
    (key) => {
      const parse = () => parseServerEnv({ INDEXNOW_KEY: key });
      expect(parse).toThrow(/INDEXNOW_KEY debe tener de 8 a 128/);
      expect(parse).not.toThrow(key);
    },
  );
});

describe("parseServerEnv: Analytics y verificación de buscadores", () => {
  it("vacías no publican nada", () => {
    expect(parseServerEnv({ GA_MEASUREMENT_ID: "" }).searchServices).toEqual({
      gaMeasurementId: null,
      googleSiteVerification: null,
      bingSiteVerification: null,
    });
  });

  it("acepta los códigos de Google y Bing", () => {
    expect(
      parseServerEnv({
        GA_MEASUREMENT_ID: "G-AB12CD34EF",
        GOOGLE_SITE_VERIFICATION: "abcDEF123_-xyz",
        BING_SITE_VERIFICATION: "0123456789ABCDEF",
      }).searchServices,
    ).toEqual({
      gaMeasurementId: "G-AB12CD34EF",
      googleSiteVerification: "abcDEF123_-xyz",
      bingSiteVerification: "0123456789ABCDEF",
    });
  });

  it.each([
    ["GA_MEASUREMENT_ID", "UA-1234-1", /G-XXXXXXXXXX/],
    ["GA_MEASUREMENT_ID", 'G-1");alert(1)//', /G-XXXXXXXXXX/],
    ["GOOGLE_SITE_VERIFICATION", '<meta name="google-site-verification">', /sin la etiqueta/],
  ])("rechaza %s inválido", (name, value, message) => {
    expect(() => parseServerEnv({ [name]: value })).toThrow(message);
  });
});
