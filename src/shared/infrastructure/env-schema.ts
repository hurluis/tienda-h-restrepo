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

const whatsappNumber = z
  .string()
  .trim()
  .regex(/^\d{10,15}$/, WHATSAPP_HINT);

const developmentSchema = z.object({
  NEXT_PUBLIC_SITE_URL: siteUrl.default("http://localhost:3000"),
  WHATSAPP_BUSINESS_NUMBER: z.union([z.literal(""), whatsappNumber]).default(""),
  // Sin base de datos, el catálogo de ejemplo, los pedidos y las cotizaciones viven en memoria.
  DATABASE_URL: databaseUrl.optional(),
});

const productionSchema = z.object({
  NEXT_PUBLIC_SITE_URL: siteUrl.refine((url) => url.startsWith("https://"), {
    error: "En producción NEXT_PUBLIC_SITE_URL debe usar https",
  }),
  WHATSAPP_BUSINESS_NUMBER: whatsappNumber,
  // La tienda usa su rol de mínimo privilegio, nunca el administrador `postgres` (ADR-0018).
  DATABASE_URL: databaseUrl.refine((url) => !new URL(url).username.startsWith("postgres"), {
    error: "En producción DATABASE_URL debe usar el rol tienda_app, no postgres",
  }),
});

export interface ServerEnv {
  /** URL pública del sitio, sin barra final. */
  readonly NEXT_PUBLIC_SITE_URL: string;
  /** Vacío solo fuera de producción: WhatsApp deja que la persona elija el contacto. */
  readonly WHATSAPP_BUSINESS_NUMBER: string;
  /** Conexión con PostgreSQL. `null` solo fuera de producción: se usan los adaptadores en memoria. */
  readonly DATABASE_URL: string | null;
  readonly isProductionDeployment: boolean;
}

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
  return {
    ...parsed.data,
    DATABASE_URL: parsed.data.DATABASE_URL ?? null,
    isProductionDeployment: production,
  };
}
