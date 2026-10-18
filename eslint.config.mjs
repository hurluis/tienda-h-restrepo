import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Mismos archivos que cubre eslint-config-next (donde registra los plugins "import" y TypeScript).
    files: ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
    rules: {
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "no-console": ["error", { allow: ["warn", "error"] }],
      eqeqeq: ["error", "always"],
      "import/no-default-export": "error",
    },
  },
  {
    // Next.js exige export default en archivos de rutas y configuración.
    files: [
      "src/app/**/{page,layout,not-found,error,global-error,loading,template,default}.tsx",
      "src/app/**/{robots,sitemap,manifest,icon,apple-icon,opengraph-image,twitter-image}.{ts,tsx}",
      "*.config.{ts,mts,mjs}",
    ],
    rules: { "import/no-default-export": "off" },
  },
  {
    // Las capas internas no dependen de React ni de Next (ver docs/architecture).
    files: ["src/modules/*/domain/**", "src/modules/*/application/**", "src/shared/kernel/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["react", "react-dom", "next", "next/*"],
              message: "El dominio y la aplicación no dependen de frameworks.",
            },
          ],
        },
      ],
    },
  },
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
    "docs/**",
  ]),
]);
