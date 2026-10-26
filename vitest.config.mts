import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

// Tres proyectos: el núcleo (dominio, aplicación, infraestructura) corre en Node puro; los componentes
// de presentación, en jsdom; y la integración corre los contratos de los repositorios contra PostgreSQL
// (solo con DATABASE_URL_TEST y fuera de `npm test`). Ver docs/architecture/testing.md.
export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    clearMocks: true,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
    projects: [
      {
        extends: true,
        test: {
          name: "core",
          environment: "node",
          include: ["src/**/*.test.ts"],
          exclude: ["src/**/*.integration.test.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "ui",
          environment: "jsdom",
          include: ["src/**/*.test.tsx"],
          setupFiles: ["./vitest.setup.ui.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          environment: "node",
          include: ["src/**/*.integration.test.ts"],
          // DATABASE_URL_TEST sale de .env.local (nunca se versiona) o del entorno de CI.
          env: loadEnv("test", process.cwd(), "DATABASE_URL_TEST"),
          globalSetup: ["./vitest.setup.integration.ts"],
          // Todos los archivos comparten la misma base: uno vacía las tablas del panel (ingreso) mientras
          // otro tiene una sesión abierta (catálogo). En paralelo se pisan; uno por uno, no.
          fileParallelism: false,
          testTimeout: 30_000,
          hookTimeout: 60_000,
        },
      },
    ],
    coverage: {
      provider: "v8",
      // Reglas de negocio, adaptadores, traducciones de URL y errores, y la frontera del servidor.
      // Quedan fuera los componentes (los cubre Playwright), la composición y las lecturas con caché de Next.
      include: [
        "src/modules/**/{domain,application,infrastructure}/**/*.ts",
        "src/modules/**/presentation/**/*.ts",
        "src/shared/{kernel,infrastructure}/**/*.ts",
        "src/server/**/*.ts",
      ],
      exclude: [
        "**/*.test.*",
        "**/testing/**",
        "**/index.ts",
        "**/seed/*.seed.ts",
        "src/server/container.ts",
        "src/server/catalog-queries.ts",
        "src/server/site.ts",
        "src/shared/infrastructure/env.ts",
        // Los adaptadores de PostgreSQL los cubre el proyecto `integration` (contratos contra la base).
        "**/infrastructure/postgres-*.ts",
        "src/shared/infrastructure/database.ts",
      ],
      thresholds: { lines: 95, functions: 95, branches: 90, statements: 95 },
    },
  },
});
