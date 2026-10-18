import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Dos proyectos: el núcleo (dominio, aplicación, infraestructura) corre en Node puro;
// los componentes de presentación corren en jsdom. Ver docs/architecture/testing.md.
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
      ],
      thresholds: { lines: 95, functions: 95, branches: 90, statements: 95 },
    },
  },
});
