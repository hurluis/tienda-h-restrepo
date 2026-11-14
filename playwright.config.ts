import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const isCI = Boolean(process.env.CI);

/**
 * Cuenta de demostración del panel para las pruebas (ADR-0020, decisión 14). Solo existe en memoria, sin
 * base de datos: `env-schema.ts` la rechaza en producción. No es ni se parece a una contraseña real.
 */
export const PANEL_DEMO_ACCOUNT = {
  email: "panel-e2e@tienda.test",
  password: "solo-para-pruebas-e2e-2026",
} as const;

// En local usa el Chrome instalado; en CI (o con PLAYWRIGHT_CHANNEL vacío), el Chromium de Playwright.
const channel = process.env.PLAYWRIGHT_CHANNEL ?? (isCI ? undefined : "chrome");

/** Pruebas de extremo a extremo sobre la compilación de producción, en celular y escritorio. */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  failOnFlakyTests: isCI,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [
    { name: "movil", use: { ...devices["Pixel 7"], ...(channel ? { channel } : {}) } },
    { name: "escritorio", use: { ...devices["Desktop Chrome"], ...(channel ? { channel } : {}) } },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    // Siempre una compilación nueva: reutilizar un servidor viejo podría dar un verde falso.
    reuseExistingServer: false,
    timeout: 240_000,
    env: {
      ...process.env,
      NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`,
      // Número ficticio: las pruebas interceptan wa.me y nunca abren WhatsApp.
      WHATSAPP_BUSINESS_NUMBER: "573000000000",
      // Catálogo de ejemplo en memoria: sin conexión a la base y sin pedidos de prueba en Supabase.
      // Una variable vacía gana sobre la de .env.local (Next.js no la sobrescribe).
      DATABASE_URL: "",
      INDEXNOW_KEY: "",
      // Sin clave de servicio, la subida de videos del panel queda "no disponible": las pruebas nunca firman
      // ni suben nada a un bucket real, aunque la clave esté en .env.local (ADR-0023).
      SUPABASE_SERVICE_ROLE_KEY: "",
      PANEL_DEMO_EMAIL: PANEL_DEMO_ACCOUNT.email,
      PANEL_DEMO_PASSWORD: PANEL_DEMO_ACCOUNT.password,
    },
  },
});
