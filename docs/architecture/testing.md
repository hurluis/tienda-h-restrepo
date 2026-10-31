# Pruebas

Estrategia y razones: [ADR-0009](../adr/0009-estrategia-de-pruebas.md).

## Comandos

| Comando                    | Qué corre                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------ |
| `npm test`                 | Pruebas de Vitest de núcleo e interfaz (sin base de datos)                                 |
| `npm run test:watch`       | Vitest en modo observación                                                                 |
| `npm run test:coverage`    | Vitest con cobertura y umbrales                                                            |
| `npm run test:e2e`         | Playwright sobre la compilación de producción (compila y levanta en el puerto 3100)        |
| `npm run test:integration` | Contratos y permisos contra PostgreSQL, un archivo a la vez (necesita `DATABASE_URL_TEST`) |
| `npm run verify`           | Tipos, lint, arquitectura, formato y pruebas con cobertura                                 |

## Proyectos de Vitest

`vitest.config.mts` define tres proyectos:

- **core** (`*.test.ts`, entorno Node): dominio, casos de uso, adaptadores en memoria, configuración.
- **ui** (`*.test.tsx`, entorno jsdom): componentes con Testing Library. Usa `vitest.setup.ui.ts`.
- **integration** (`*.integration.test.ts`, entorno Node): adaptadores de PostgreSQL contra una base real. No corre con `npm test` ni con `npm run verify`. Corre **en serie** (`fileParallelism: false`): todos los archivos comparten la misma base, y dos de ellos usaban las tablas de sesión del panel a la vez, así que se pisaban cuando corrían en paralelo.

## Qué mide la cobertura

`npm run test:coverage` exige 95 % de líneas, funciones y sentencias y 90 % de ramas sobre dominio, aplicación, infraestructura, la presentación sin componentes (`*.ts`), el núcleo, la configuración y `src/server` (sin la composición ni las lecturas con caché de Next, que cubre Playwright).

La cobertura dice qué líneas se ejecutan, no qué reglas se verifican. La auditoría de pruebas lo demostró con mutaciones a mano: 17 de 24 sobrevivían con 99 % de cobertura. Por eso cada regla de negocio necesita una prueba que falle si la regla cambia (bordes, fechas, empates), no solo que pase por la línea.

## Dónde va cada prueba

| Qué se prueba            | Archivo                           | Con qué datos                                                                      |
| ------------------------ | --------------------------------- | ---------------------------------------------------------------------------------- |
| Regla de dominio         | `domain/x.test.ts`                | Constructores de `modules/<m>/testing`                                             |
| Caso de uso              | `application/use-cases/x.test.ts` | Dobles de los puertos de `testing/` y reloj fijo (`shared/testing/fixed-clock.ts`) |
| Adaptador de repositorio | `infrastructure/x.test.ts`        | Ejecuta el contrato `testing/*.contract.ts`                                        |
| Adaptador de PostgreSQL  | `*.integration.test.ts`           | El mismo contrato en `tienda_pruebas`; el panel, con una sesión real               |
| Componente               | `presentation/x.test.tsx`         | DTO de ejemplo; consultas por rol y texto                                          |
| Recorrido completo       | `e2e/*.spec.ts`                   | Catálogo de demostración en memoria; el panel, con la cuenta de demostración       |

## Reglas

- Un caso de uso no se prueba con la infraestructura real: se usan dobles de los puertos. La regla `tests-respect-layers` de `.dependency-cruiser.cjs` lo verifica en cada `npm run arch`.
- Nada depende de la hora real: se usa `fixedClock("2026-10-16T15:00:00Z")`, o `manualClock` (`identity/testing`) cuando la prueba necesita que pase el tiempo (bloqueos y vencimiento de la sesión).
- Los nombres de las pruebas describen el comportamiento del negocio y, si aplica, el requisito (`"vuelve sola al precio normal (requisito C18)"`).
- Los fixtures incluyen casos incómodos a propósito: ofertas vencidas y programadas, agotados en oferta, categorías cuyo id no es su slug.
- Las pruebas de Playwright interceptan `https://wa.me/**`: nunca abren WhatsApp de verdad. Compilan con su propia configuración (`NEXT_PUBLIC_SITE_URL` en el puerto 3100 y un número ficticio) y nunca reutilizan un servidor viejo.
- Las pruebas del panel en Playwright ingresan con la cuenta de demostración (`PANEL_DEMO_EMAIL` y `PANEL_DEMO_PASSWORD`), que solo existe sin `DATABASE_URL` y fuera de producción ([ADR-0020](../adr/0020-panel-de-administracion.md)). Nunca usan una cuenta real ni las contraseñas del prototipo. Lo que guardan queda en la memoria del servidor de prueba y se pierde al apagarlo.
- En local, Playwright usa el Chrome instalado (`PLAYWRIGHT_CHANNEL` lo cambia); en CI, el Chromium que instala Playwright.
- Cada prueba de extremo a extremo falla si el navegador registra errores en la consola, salvo los que la prueba declare con `expectConsoleError`.
- Playwright no intercepta peticiones que llegan por una redirección: para verificar un `303` a WhatsApp se captura la respuesta del servidor con `route.fetch({ maxRedirects: 0 })`, nunca se deja salir la navegación.

## Pruebas de integración con PostgreSQL

`npm run test:integration` corre los mismos contratos que la memoria contra PostgreSQL, más:

- **Permisos que dejan las migraciones** (`src/shared/infrastructure/database.integration.test.ts`): `tienda_app` solo lee el catálogo, las fotos y los videos (`categories`, `products`, `product_images`, `product_videos`, `product_photos`) e inserta cotizaciones; no tiene nada en las tablas del panel; ejecuta las cinco funciones `tienda.admin_*` pero no `require_admin`, que es interna; `anon` y `authenticated` (la API de datos de Supabase) no ven el esquema ni ejecutan esas funciones; todas las tablas tienen RLS; y las tablas de pedidos ya no existen ([ADR-0019](../adr/0019-pedidos-solo-por-whatsapp.md)).
- **Escrituras del panel** (`catalog/infrastructure/postgres-repositories.integration.test.ts`): sin una sesión vigente la base rechaza guardar productos y fotos (`catalog_write.unauthorized`), y guardar varios productos es todo o nada.
- **Ingreso** (`identity/infrastructure/postgres-admin-authenticator.integration.test.ts`): el contrato de `AdminAuthenticator` contra `tienda.admin_sign_in`, con bcrypt de costo 4 para que corra rápido (las cuentas reales usan 12) y el tiempo adelantado corriendo hacia atrás las horas guardadas.
- **Semilla** (`supabase/seed.sql`): se corre dos veces y se verifica que sea idempotente (lo que se cambie de un producto de la semilla, como su precio, estado o un video, se restablece), que las 8 categorías sean iguales a `STORE_CATEGORIES`, que los 33 productos pasen el dominio (`createProduct` omite los que no), que cada categoría salvo "Equipos de oficina" tenga productos, que las referencias y las direcciones sean únicas, que cada foto exista en `public/` y que el bloque "Productos nuevos" se pueda correr por sí solo. Ya no se compara con una semilla en TypeScript: esa dejó de existir con el catálogo real ([ADR-0021](../adr/0021-videos-categorias-y-condiciones.md)).

La base de pruebas:

- **Dónde:** en la base de datos **`tienda_pruebas`**, aparte de la de producción (`postgres`) pero en la misma instancia de Supabase, sin costo. Su dueño es el rol `tienda_test`, que no tiene ningún permiso sobre los datos reales.
- **Cómo se arma:** antes de cada corrida, `vitest.setup.integration.ts` borra el esquema `tienda` de esa base y lo rehace con `supabase/migrations/*.sql`, en orden. Se niega a correr si la URL apunta a otra base. Cada archivo de pruebas vacía sus propias tablas antes de cada prueba.
- **Configuración:** `DATABASE_URL_TEST` en `.env.local` (nunca se versiona), con el pooler en modo transacción: `postgresql://tienda_test.<ref>:<clave>@aws-0-us-east-1.pooler.supabase.com:6543/tienda_pruebas`. Sin la variable, las pruebas se omiten.
- **Por qué una base aparte y no un esquema `tienda_pruebas`:** las migraciones se aplican sin reescribir nombres, los adaptadores no reciben un parámetro de esquema y el rol de pruebas no necesita permiso para crear esquemas en producción ([ADR-0018](../adr/0018-postgresql-en-supabase.md)). La misma suite sirve contra un PostgreSQL local o de CI que tenga los roles de Supabase (`anon`, `authenticated`).
- **Pruebas de extremo a extremo:** Playwright compila con `DATABASE_URL` vacía y usa la memoria (el catálogo de demostración de `buildDemoCatalog`: ficticio, con las 8 categorías de `STORE_CATEGORIES` y productos solo en 4, más los casos que el inventario real aún no tiene, como oferta, agotado y videos), para no depender de la red ni escribir en Supabase. Las pruebas no usan el catálogo real: sus precios son provisionales.

## Compilar a una hora dada

Para comprobar la compilación cerca de medianoche (ADR-0006), `scripts/fake-date.mjs` adelanta el reloj del proceso:

```bash
FAKE_NOW=2026-10-17T04:57:30Z NODE_OPTIONS="--import ./scripts/fake-date.mjs" npx next build
```

## Contratos de puertos

Cada puerto de persistencia tiene una batería de pruebas compartida. La corren los adaptadores en memoria, los adaptadores de PostgreSQL (`*.integration.test.ts`) y, en el catálogo, **los dobles de prueba**, para que ninguno se comporte distinto:

| Contrato                                           | Puerto                       | Qué fija                                                                                                                                                                                      |
| -------------------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `catalog/testing/product-repository.contract.ts`   | `ProductRepository`          | Lectura de productos con todos sus campos, incluidos los videos en su orden                                                                                                                   |
| `catalog/testing/category-repository.contract.ts`  | `CategoryRepository`         | Lectura de categorías                                                                                                                                                                         |
| `catalog/testing/product-editor.contract.ts`       | `ProductEditor`              | Lo guardado se vuelve a leer igual por el `ProductRepository` del mismo catálogo, con las fotos y los videos en el orden dado; varios a la vez                                                |
| `catalog/testing/photo-store.contract.ts`          | `PhotoStore` y `PhotoReader` | La `src` lleva el id de la foto, que se lee con el mismo contenido y tipo; la misma foto subida dos veces se guarda una vez                                                                   |
| `identity/testing/admin-authenticator.contract.ts` | `AdminAuthenticator`         | Ingreso, misma respuesta exista o no el correo, bloqueo al 5.º fallo por correo y origen, sin bloqueo solo por correo, vencimiento de la sesión (2 horas sin uso, 12 horas en total) y salida |
| `quotes/testing/quote-inbox.contract.ts`           | `QuoteInbox`                 | Solicitudes con sus aceptaciones (versión y hora)                                                                                                                                             |

Usan datos completos (oferta con fechas, destacado, financiamiento, varias imágenes, aceptaciones con su versión y hora) para detectar adaptadores que pierdan campos o corran fechas. El contrato de `AdminAuthenticator` recibe cómo adelantar el tiempo (`travel`): en memoria con un reloj manual, en PostgreSQL corriendo hacia atrás las horas guardadas.
