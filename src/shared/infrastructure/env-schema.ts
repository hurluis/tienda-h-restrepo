import { z } from "zod";

/**
 * Esquema de las variables de entorno del servidor. Separado de `env.ts` (que lee `process.env`)
 * para poder probarlo sin depender del entorno real.
 *
 * En un despliegue de producción (`VERCEL_ENV=production` o `APP_ENV=production`) no hay valores por
 * defecto: si falta la URL pública o el número de WhatsApp, el servidor no arranca. Así los enlaces de
 * los pedidos nunca apuntan a localhost ni los pedidos terminan en un contacto que elige el cliente.
 */
const SITE_URL_HINT =
  "NEXT_PUBLIC_SITE_URL debe ser una URL completa, por ejemplo https://tienda.com";
const WHATSAPP_HINT =
  "WHATSAPP_BUSINESS_NUMBER debe tener solo dígitos con el indicativo del país, por ejemplo 573001234567";

const siteUrl = z.url({ error: SITE_URL_HINT }).transform((url) => url.replace(/\/+$/, ""));
const whatsappNumber = z
  .string()
  .trim()
  .regex(/^\d{10,15}$/, WHATSAPP_HINT);

const developmentSchema = z.object({
  NEXT_PUBLIC_SITE_URL: siteUrl.default("http://localhost:3000"),
  WHATSAPP_BUSINESS_NUMBER: z.union([z.literal(""), whatsappNumber]).default(""),
});

const productionSchema = z.object({
  NEXT_PUBLIC_SITE_URL: siteUrl.refine((url) => url.startsWith("https://"), {
    error: "En producción NEXT_PUBLIC_SITE_URL debe usar https",
  }),
  WHATSAPP_BUSINESS_NUMBER: whatsappNumber,
});

export interface ServerEnv {
  /** URL pública del sitio, sin barra final. */
  readonly NEXT_PUBLIC_SITE_URL: string;
  /** Vacío solo fuera de producción: WhatsApp deja que la persona elija el contacto. */
  readonly WHATSAPP_BUSINESS_NUMBER: string;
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
  return { ...parsed.data, isProductionDeployment: production };
}
