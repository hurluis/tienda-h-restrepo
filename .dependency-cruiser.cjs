/**
 * Reglas de arquitectura (Clean Architecture por módulos). Se verifican con `npm run arch` y en CI.
 * Explicación de cada capa y de por qué existen estas reglas: docs/architecture/README.md.
 *
 * Capas, de adentro hacia afuera:
 *   shared/kernel → modules/<m>/domain → modules/<m>/application → modules/<m>/{infrastructure,presentation} → server → app
 * Las dependencias solo apuntan hacia adentro.
 */

const TEST_FILE = "\\.test\\.tsx?$";
const TEST_SUPPORT = "(^src/shared/testing/|^src/modules/[^/]+/testing/)";

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      comment: "Los ciclos impiden entender y probar los módulos por separado.",
      from: {},
      to: { circular: true },
    },
    {
      name: "kernel-is-pure",
      severity: "error",
      comment:
        "El núcleo compartido solo usa la librería estándar: nada de paquetes, módulos ni frameworks.",
      from: { path: "^src/shared/kernel/", pathNot: TEST_FILE },
      to: { pathNot: "^src/shared/kernel/" },
    },
    {
      name: "domain-depends-only-on-kernel",
      severity: "error",
      comment: "El dominio de un módulo solo conoce su propio dominio y el núcleo compartido.",
      from: { path: "^src/modules/([^/]+)/domain/", pathNot: TEST_FILE },
      to: { pathNot: ["^src/modules/$1/domain/", "^src/shared/kernel/"] },
    },
    {
      name: "application-depends-inward",
      severity: "error",
      comment:
        "Los casos de uso dependen del dominio y de sus puertos, nunca de implementaciones ni frameworks.",
      from: { path: "^src/modules/([^/]+)/application/", pathNot: TEST_FILE },
      to: { pathNot: ["^src/modules/$1/(domain|application)/", "^src/shared/kernel/"] },
    },
    {
      name: "tests-respect-layers",
      severity: "error",
      comment:
        "Las pruebas de dominio y casos de uso usan dobles de los puertos, no adaptadores reales ni la web.",
      from: { path: "^src/modules/[^/]+/(domain|application)/.*\\.test\\.tsx?$" },
      to: {
        path: ["^src/modules/[^/]+/(infrastructure|presentation)/", "^src/server/", "^src/app/"],
      },
    },
    {
      name: "infrastructure-not-to-outer-layers",
      severity: "error",
      comment:
        "Los adaptadores implementan puertos; no conocen la web, la presentación ni la composición.",
      from: { path: "^src/modules/[^/]+/infrastructure/" },
      to: {
        path: ["^src/modules/[^/]+/presentation/", "^src/server/", "^src/app/", "^src/shared/ui/"],
      },
    },
    {
      name: "presentation-not-to-infrastructure",
      severity: "error",
      comment:
        "La presentación recibe DTO y acciones ya conectadas; no instancia adaptadores ni lee el entorno.",
      from: { path: "^src/modules/[^/]+/presentation/" },
      to: {
        path: [
          "^src/modules/[^/]+/infrastructure/",
          "^src/server/",
          "^src/app/",
          "^src/shared/infrastructure/",
        ],
      },
    },
    {
      name: "modules-talk-through-public-api",
      severity: "error",
      comment:
        "Un módulo solo usa otro a través de su index.ts (API pública), nunca sus carpetas internas.",
      from: { path: "^src/modules/([^/]+)/" },
      to: {
        path: "^src/modules/",
        pathNot: ["^src/modules/$1/", "^src/modules/[^/]+/index\\.ts$"],
      },
    },
    {
      name: "only-infrastructure-crosses-modules",
      severity: "error",
      comment:
        "La dependencia entre módulos pasa por un adaptador (capa anticorrupción) en infraestructura.",
      from: { path: "^src/modules/([^/]+)/(domain|application|presentation)/", pathNot: TEST_FILE },
      to: { path: "^src/modules/", pathNot: "^src/modules/$1/" },
    },
    {
      name: "shared-does-not-know-features",
      severity: "error",
      comment: "Lo compartido no depende de módulos de negocio ni de la capa web.",
      from: { path: "^src/shared/" },
      to: { path: "^src/(modules|server|app)/" },
    },
    {
      name: "ui-kit-is-presentational",
      severity: "error",
      comment: "El kit de interfaz y la configuración fija no leen el entorno ni usan adaptadores.",
      from: { path: "^src/shared/(ui|config)/" },
      to: { path: "^src/shared/infrastructure/" },
    },
    {
      name: "server-not-to-app",
      severity: "error",
      comment: "La composición y las acciones no dependen de las rutas.",
      from: { path: "^src/server/" },
      to: { path: "^src/app/" },
    },
    {
      name: "app-uses-presentation-and-server",
      severity: "error",
      comment:
        "Las rutas componen presentación y lecturas de src/server; no tocan dominio ni adaptadores directamente.",
      from: { path: "^src/app/" },
      to: { path: "^src/modules/[^/]+/(domain|application|infrastructure)/" },
    },
    {
      name: "only-container-wires-adapters",
      severity: "error",
      comment:
        "Solo la raíz de composición instancia adaptadores; el resto de src/server usa el contenedor.",
      from: { path: "^src/server/", pathNot: ["^src/server/container\\.ts$", TEST_FILE] },
      to: { path: "^src/modules/[^/]+/infrastructure/" },
    },
    {
      name: "app-does-not-read-environment",
      severity: "error",
      comment:
        "Las rutas obtienen la configuración desde src/server (por ejemplo siteUrl()), no leen el entorno.",
      from: { path: "^src/app/" },
      to: { path: "^src/shared/infrastructure/" },
    },
    {
      name: "app-uses-module-api-only-for-types",
      severity: "error",
      comment:
        "Desde las rutas, la API pública de un módulo solo se usa para tipos; las operaciones pasan por src/server.",
      from: { path: "^src/app/" },
      to: { path: "^src/modules/[^/]+/index\\.ts$", dependencyTypesNot: ["type-only"] },
    },
    {
      name: "no-test-code-in-production",
      severity: "error",
      comment:
        "El código de producción no importa pruebas, dobles de prueba ni librerías de pruebas.",
      from: { path: "^src/", pathNot: [TEST_FILE, TEST_SUPPORT] },
      to: {
        path: [TEST_FILE, TEST_SUPPORT, "node_modules/(vitest|@testing-library|@playwright)/"],
      },
    },
    {
      name: "not-to-dev-dependency",
      severity: "error",
      comment: "El código que se despliega no puede depender de devDependencies.",
      from: { path: "^src/", pathNot: [TEST_FILE, TEST_SUPPORT] },
      to: { dependencyTypes: ["npm-dev"], pathNot: "node_modules/@types/" },
    },
    {
      name: "no-unresolvable",
      severity: "error",
      from: {},
      to: { couldNotResolve: true },
    },
    {
      name: "no-orphans",
      severity: "warn",
      comment: "Archivo que nadie importa: probablemente código muerto.",
      from: {
        orphan: true,
        pathNot: [TEST_FILE, "\\.d\\.ts$", "^src/app/", "\\.contract\\.ts$"],
      },
      to: {},
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    // Solo se excluye la salida de compilación. node_modules NO se excluye: las reglas necesitan
    // ver qué paquetes importa cada capa (doNotFollow evita recorrerlos por dentro).
    exclude: { path: "^\\.next/" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default", "types"],
      extensions: [".ts", ".tsx", ".js", ".mjs", ".cjs", ".json", ".css"],
    },
    reporterOptions: {
      text: { highlightFocused: true },
    },
  },
};
