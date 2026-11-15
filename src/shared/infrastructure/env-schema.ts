import { z } from "zod";

/**
 * Esquema de las variables de entorno del servidor. Separado de `env.ts` (que lee `process.env`)
 * para poder probarlo sin depender del entorno real.
 *
 * En un despliegue de producción (`VERCEL_ENV=production` o `APP_ENV=production`) no hay valores por
 * defecto: si falta la URL pública, el número de WhatsApp o la base de datos, el servidor no arranca.
 * Así los enlaces de los pedidos nunca apuntan a localhost, los pedidos no terminan en un contacto que
 * elige el cliente y nada se guarda en la memoria de un proceso que se reinicia (ADR-0018).
 */
const SITE_URL_HINT =
  "NEXT_PUBLIC_SITE_URL debe ser una URL completa, por ejemplo https://tienda.com";
const WHATSAPP_HINT =
  "WHATSAPP_BUSINESS_NUMBER debe tener solo dígitos con el indicativo del país, por ejemplo 573001234567";

const siteUrl = z.url({ error: SITE_URL_HINT }).transform((url) => url.replace(/\/+$/, ""));
// Nunca se repite el valor en el mensaje: lleva la contraseña de la base de datos.
const DATABASE_HINT =
  "DATABASE_URL debe ser la URL del pooler de Supabase en modo transacción, postgresql://rol.proyecto:clave@host:6543/postgres";
const databaseUrl = z.url({ protocol: /^postgres(ql)?$/, error: DATABASE_HINT });

// Clave de servicio de Supabase (ADR-0023): se salta toda política RLS, así que es secreta y nunca se repite
// en un mensaje de error. Opcional: sin ella el panel no puede subir videos como archivo.
const SERVICE_ROLE_KEY_HINT =
  "SUPABASE_SERVICE_ROLE_KEY debe ser la clave de servicio de Supabase completa (service_role o secret), sin espacios";
const serviceRoleKey = z
  .string()
  .trim()
  .min(20, { error: SERVICE_ROLE_KEY_HINT })
  .regex(/^\S+$/, { error: SERVICE_ROLE_KEY_HINT });

const whatsappNumber = z
  .string()
  .trim()
  .regex(/^\d{10,15}$/, WHATSAPP_HINT);

const indexNowKey = z.string().regex(/^[A-Za-z0-9-]{8,128}$/, {
  error: "INDEXNOW_KEY debe tener de 8 a 128 letras, dígitos o guiones, sin espacios",
});

// Servicios de buscadores y medición: todos públicos (van en el HTML) y opcionales. Vacíos, no se publica
// nada ni se carga ningún script de terceros.
const searchServices = {
  GA_MEASUREMENT_ID: z
    .string()
    .regex(/^G-[A-Z0-9]{4,20}$/, { error: "GA_MEASUREMENT_ID debe tener la forma G-XXXXXXXXXX" })
    .optional(),
  GOOGLE_SITE_VERIFICATION: z
    .string()
    .regex(/^[A-Za-z0-9_-]{10,100}$/, {
      error: "GOOGLE_SITE_VERIFICATION es solo el código del atributo content, sin la etiqueta",
    })
    .optional(),
  BING_SITE_VERIFICATION: z
    .string()
    .regex(/^[A-Za-z0-9_-]{10,100}$/, {
      error: "BING_SITE_VERIFICATION es solo el código del atributo content, sin la etiqueta",
    })
    .optional(),
};

// Cuenta de demostración del panel: solo con los datos en memoria, nunca en producción. Los mensajes
// tampoco repiten la contraseña.
const PANEL_DEMO_IN_PRODUCTION =
  "no se permite en producción: el panel ingresa con las cuentas de la base de datos";

const developmentSchema = z
  .object({
    NEXT_PUBLIC_SITE_URL: siteUrl.default("http://localhost:3000"),
    WHATSAPP_BUSINESS_NUMBER: z.union([z.literal(""), whatsappNumber]).default(""),
    // Sin base de datos, el catálogo de demostración, los pedidos y las cotizaciones viven en memoria.
    DATABASE_URL: databaseUrl.optional(),
    SUPABASE_SERVICE_ROLE_KEY: serviceRoleKey.optional(),
    INDEXNOW_KEY: indexNowKey.optional(),
    ...searchServices,
    PANEL_DEMO_EMAIL: z
      .email({ error: "PANEL_DEMO_EMAIL debe ser un correo, por ejemplo demo@tienda.test" })
      .optional(),
    PANEL_DEMO_PASSWORD: z
      .string()
      .min(16, { error: "PANEL_DEMO_PASSWORD debe tener 16 caracteres o más" })
      .optional(),
  })
  .refine(
    (env) => (env.PANEL_DEMO_EMAIL === undefined) === (env.PANEL_DEMO_PASSWORD === undefined),
    {
      path: ["PANEL_DEMO_PASSWORD"],
      error: "Define PANEL_DEMO_EMAIL y PANEL_DEMO_PASSWORD juntas, o ninguna de las dos",
    },
  )
  .refine(
    (env) =>
      env.DATABASE_URL === undefined ||
      (env.PANEL_DEMO_EMAIL === undefined && env.PANEL_DEMO_PASSWORD === undefined),
    {
      path: ["PANEL_DEMO_EMAIL"],
      error:
        "PANEL_DEMO_EMAIL y PANEL_DEMO_PASSWORD solo sirven sin DATABASE_URL: con base de datos se ingresa con las cuentas reales",
    },
  );

const productionSchema = z.object({
  NEXT_PUBLIC_SITE_URL: siteUrl.refine((url) => url.startsWith("https://"), {
    error: "En producción NEXT_PUBLIC_SITE_URL debe usar https",
  }),
  WHATSAPP_BUSINESS_NUMBER: whatsappNumber,
  // La tienda usa su rol de mínimo privilegio, nunca el administrador `postgres` (ADR-0018).
  DATABASE_URL: databaseUrl.refine((url) => !new URL(url).username.startsWith("postgres"), {
    error: "En producción DATABASE_URL debe usar el rol tienda_app, no postgres",
  }),
  SUPABASE_SERVICE_ROLE_KEY: serviceRoleKey.optional(),
  INDEXNOW_KEY: indexNowKey.optional(),
  ...searchServices,
  PANEL_DEMO_EMAIL: z.undefined({ error: `PANEL_DEMO_EMAIL ${PANEL_DEMO_IN_PRODUCTION}` }),
  PANEL_DEMO_PASSWORD: z.undefined({ error: `PANEL_DEMO_PASSWORD ${PANEL_DEMO_IN_PRODUCTION}` }),
});

/** Cuenta con la que se ingresa al panel cuando todo vive en memoria (desarrollo y pruebas e2e). */
export interface PanelDemoAccount {
  readonly email: string;
  readonly password: string;
}

interface CommonServerEnv {
  /** URL pública del sitio, sin barra final. */
  readonly NEXT_PUBLIC_SITE_URL: string;
  /** Vacío solo fuera de producción: WhatsApp deja que la persona elija el contacto. */
  readonly WHATSAPP_BUSINESS_NUMBER: string;
  readonly isProductionDeployment: boolean;
  /** Clave de servicio de Supabase para firmar subidas de video; `null` si no hay (ADR-0023). SECRETA. */
  readonly supabaseServiceRoleKey: string | null;
  /** Clave pública de verificación de IndexNow; `null` desactiva los avisos. */
  readonly indexNowKey: string | null;
  /** Google Analytics 4 y verificación de Search Console y Bing Webmaster; `null` = no se usan. */
  readonly searchServices: {
    readonly gaMeasurementId: string | null;
    readonly googleSiteVerification: string | null;
    readonly bingSiteVerification: string | null;
  };
}

/**
 * `DATABASE_URL` es la conexión con PostgreSQL; `null` solo fuera de producción, y entonces se usan los
 * adaptadores en memoria. Solo en ese caso puede haber cuenta de demostración del panel.
 */
export type ServerEnv = CommonServerEnv &
  (
    | { readonly DATABASE_URL: string; readonly panelDemoAccount: null }
    | { readonly DATABASE_URL: null; readonly panelDemoAccount: PanelDemoAccount | null }
  );

export type EnvSource = Readonly<Record<string, string | undefined>>;

export const isProductionDeployment = (source: EnvSource): boolean =>
  source.VERCEL_ENV === "production" || source.APP_ENV === "production";

/** Valida las variables. Lanza un error que nombra cada variable con problemas y cómo arreglarla. */
export function parseServerEnv(source: EnvSource): ServerEnv {
  const production = isProductionDeployment(source);
  const values = {
    // Una variable vacía cuenta como no definida. En las vistas previas de Vercel se usa su propia URL.
    NEXT_PUBLIC_SITE_URL:
      source.NEXT_PUBLIC_SITE_URL ||
      (source.VERCEL_URL ? `https://${source.VERCEL_URL}` : undefined),
    WHATSAPP_BUSINESS_NUMBER: source.WHATSAPP_BUSINESS_NUMBER,
    DATABASE_URL: source.DATABASE_URL || undefined,
    SUPABASE_SERVICE_ROLE_KEY: source.SUPABASE_SERVICE_ROLE_KEY || undefined,
    INDEXNOW_KEY: source.INDEXNOW_KEY || undefined,
    GA_MEASUREMENT_ID: source.GA_MEASUREMENT_ID || undefined,
    GOOGLE_SITE_VERIFICATION: source.GOOGLE_SITE_VERIFICATION || undefined,
    BING_SITE_VERIFICATION: source.BING_SITE_VERIFICATION || undefined,
    PANEL_DEMO_EMAIL: source.PANEL_DEMO_EMAIL || undefined,
    PANEL_DEMO_PASSWORD: source.PANEL_DEMO_PASSWORD || undefined,
  };
  const parsed = (production ? productionSchema : developmentSchema).safeParse(values);
  if (!parsed.success) {
    const problems = parsed.error.issues.map(
      (issue) => `- ${issue.path.join(".")}: ${issue.message}`,
    );
    throw new Error(
      `Configuración inválida${production ? " para producción" : ""} (revisa .env.local o .env.example):\n${problems.join("\n")}`,
    );
  }
  const {
    DATABASE_URL,
    PANEL_DEMO_EMAIL,
    PANEL_DEMO_PASSWORD,
    SUPABASE_SERVICE_ROLE_KEY,
    INDEXNOW_KEY,
    GA_MEASUREMENT_ID,
    GOOGLE_SITE_VERIFICATION,
    BING_SITE_VERIFICATION,
    ...common
  } = parsed.data;
  const env = {
    ...common,
    isProductionDeployment: production,
    supabaseServiceRoleKey: SUPABASE_SERVICE_ROLE_KEY ?? null,
    indexNowKey: INDEXNOW_KEY ?? null,
    searchServices: {
      gaMeasurementId: GA_MEASUREMENT_ID ?? null,
      googleSiteVerification: GOOGLE_SITE_VERIFICATION ?? null,
      bingSiteVerification: BING_SITE_VERIFICATION ?? null,
    },
  };
  if (DATABASE_URL !== undefined) return { ...env, DATABASE_URL, panelDemoAccount: null };
  return {
    ...env,
    DATABASE_URL: null,
    panelDemoAccount:
      PANEL_DEMO_EMAIL !== undefined && PANEL_DEMO_PASSWORD !== undefined
        ? { email: PANEL_DEMO_EMAIL, password: PANEL_DEMO_PASSWORD }
        : null,
  };
}
