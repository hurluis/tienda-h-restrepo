# Pruebas

Estrategia y razones: [ADR-0009](../adr/0009-estrategia-de-pruebas.md).

## Comandos

| Comando                 | Qué corre                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------- |
| `npm test`              | Todas las pruebas de Vitest (núcleo + interfaz)                                     |
| `npm run test:watch`    | Vitest en modo observación                                                          |
| `npm run test:coverage` | Vitest con cobertura y umbrales                                                     |
| `npm run test:e2e`      | Playwright sobre la compilación de producción (compila y levanta en el puerto 3100) |
| `npm run verify`        | Tipos, lint, arquitectura, formato y pruebas con cobertura                          |

## Proyectos de Vitest

`vitest.config.mts` define dos proyectos:

- **core** (`*.test.ts`, entorno Node): dominio, casos de uso, adaptadores, configuración.
- **ui** (`*.test.tsx`, entorno jsdom): componentes con Testing Library. Usa `vitest.setup.ui.ts`.

## Qué mide la cobertura

`npm run test:coverage` exige 95 % de líneas, funciones y sentencias y 90 % de ramas sobre dominio, aplicación, infraestructura, la presentación sin componentes (`*.ts`), el núcleo, la configuración y `src/server` (sin la composición ni las lecturas con caché de Next, que cubre Playwright).

La cobertura dice qué líneas se ejecutan, no qué reglas se verifican. La auditoría de pruebas lo demostró con mutaciones a mano: 17 de 24 sobrevivían con 99 % de cobertura. Por eso cada regla de negocio necesita una prueba que falle si la regla cambia (bordes, fechas, empates), no solo que pase por la línea.

## Dónde va cada prueba

| Qué se prueba            | Archivo                           | Con qué datos                                                                      |
| ------------------------ | --------------------------------- | ---------------------------------------------------------------------------------- |
| Regla de dominio         | `domain/x.test.ts`                | Constructores de `modules/<m>/testing`                                             |
| Caso de uso              | `application/use-cases/x.test.ts` | Dobles de los puertos de `testing/` y reloj fijo (`shared/testing/fixed-clock.ts`) |
| Adaptador de repositorio | `infrastructure/x.test.ts`        | Ejecuta el contrato `testing/*.contract.ts`                                        |
| Componente               | `presentation/x.test.tsx`         | DTO de ejemplo; consultas por rol y texto                                          |
| Recorrido completo       | `e2e/*.spec.ts`                   | Catálogo de ejemplo en memoria                                                     |

## Reglas

- Un caso de uso no se prueba con la infraestructura real: se usan dobles de los puertos. La regla `tests-respect-layers` de `.dependency-cruiser.cjs` lo verifica en cada `npm run arch`.
- Nada depende de la hora real: se usa `fixedClock("2026-10-16T15:00:00Z")`.
- Los nombres de las pruebas describen el comportamiento del negocio y, si aplica, el requisito (`"vuelve sola al precio normal (requisito C18)"`).
- Los fixtures incluyen casos incómodos a propósito: ofertas vencidas y programadas, agotados en oferta, categorías cuyo id no es su slug.
- Las pruebas de Playwright interceptan `https://wa.me/**`: nunca abren WhatsApp de verdad. Compilan con su propia configuración (`NEXT_PUBLIC_SITE_URL` en el puerto 3100 y un número ficticio) y nunca reutilizan un servidor viejo.
- En local, Playwright usa el Chrome instalado (`PLAYWRIGHT_CHANNEL` lo cambia); en CI, el Chromium que instala Playwright.
- Cada prueba de extremo a extremo falla si el navegador registra errores en la consola, salvo los que la prueba declare con `expectConsoleError`.
- Playwright no intercepta peticiones que llegan por una redirección: para verificar un `303` a WhatsApp se captura la respuesta del servidor con `route.fetch({ maxRedirects: 0 })`, nunca se deja salir la navegación.

## Compilar a una hora dada

Para comprobar la compilación cerca de medianoche (ADR-0006), `scripts/fake-date.mjs` adelanta el reloj del proceso:

```bash
FAKE_NOW=2026-10-17T04:57:30Z NODE_OPTIONS="--import ./scripts/fake-date.mjs" npx next build
```

## Contratos de puertos

Cada puerto de persistencia tiene una batería de pruebas compartida: `catalog/testing/product-repository.contract.ts`, `catalog/testing/category-repository.contract.ts` y `ordering/testing/order-repository.contract.ts`. La corren los adaptadores en memoria **y los dobles de prueba**, para que un doble no se comporte distinto a lo real. Usan datos completos (oferta con fechas, destacado, financiamiento, varias imágenes) para detectar adaptadores que pierdan campos o corran fechas. Cuando se implemente el repositorio de base de datos, su prueba es una línea:

```ts
describeProductRepositoryContract("postgres", (products) =>
  createPostgresProductRepository(testDb, products),
);
```
