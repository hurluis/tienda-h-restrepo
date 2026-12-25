# Tienda Jorge H. Restrepo

Tienda en línea de equipos y suministros de impresión, fotocopiado y papelería en Medellín: equipos nuevos, reacondicionados e importados de segunda, ofertas con fecha, videos de producto y pedidos por WhatsApp con el mensaje ya escrito. Construida para crecer hacia pagos en línea sin reescribirse.

## Inicio rápido

Requisitos: Node.js 24 o superior (`nvm use` toma la versión de `.nvmrc`).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abre http://localhost:3000. Sin `DATABASE_URL`, se carga en memoria un catálogo de demostración (ficticio, `buildDemoCatalog`) y no hace falta base de datos. Con `DATABASE_URL` (PostgreSQL en Supabase, ver [ADR-0018](docs/adr/0018-postgresql-en-supabase.md)), la tienda lee y guarda en la base. Los pedidos no se guardan en ningún caso: salen completos por WhatsApp ([ADR-0019](docs/adr/0019-pedidos-solo-por-whatsapp.md)).

## Panel de administración

El dueño administra el catálogo desde un panel privado: lista de productos con edición rápida, crear y editar productos con sus fotos y videos, condición, ofertas, destacado, financiamiento y descuentos a varios productos o a una categoría. Su dirección no se publica en este repositorio ni se enlaza desde la tienda; el acceso lo protegen el ingreso y la sesión, que se validan en el servidor en cada acción.

En desarrollo, sin base de datos, se usa una cuenta de demostración que solo existe en la memoria del proceso y que se rechaza en producción. Las instrucciones están en `.env.example`.

## Comandos

| Comando                           | Qué hace                                                             |
| --------------------------------- | -------------------------------------------------------------------- |
| `npm run dev`                     | Servidor de desarrollo                                               |
| `npm run build` / `npm start`     | Compilación y servidor de producción                                 |
| `npm run verify`                  | Tipos, lint, reglas de arquitectura, formato y pruebas con cobertura |
| `npm test`                        | Pruebas unitarias y de componentes (Vitest)                          |
| `npm run test:integration`        | Contratos y permisos contra PostgreSQL (`DATABASE_URL_TEST`)         |
| `npm run test:e2e`                | Pruebas de extremo a extremo (Playwright, móvil y escritorio)        |
| `npm run arch`                    | Verifica que las dependencias respeten la arquitectura               |
| `npm run arch:graph`              | Diagrama Mermaid de dependencias entre capas                         |
| `npm run lint` / `npm run format` | ESLint y Prettier                                                    |

Los hooks de git corren lint y formato antes de cada commit, y tipos, arquitectura y pruebas antes de cada push.

## Tecnología

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript 6 estricto · CSS Modules con tokens · zod · PostgreSQL en Supabase con postgres.js · Vitest + Testing Library · Playwright · dependency-cruiser. Razones y alternativas: [docs/adr](docs/adr).

## Arquitectura

Clean Architecture en un monolito modular. Cada módulo de negocio (`src/modules/catalog`, `src/modules/ordering`, `src/modules/quotes`, `src/modules/identity`) tiene dominio, casos de uso, adaptadores y presentación; las dependencias solo apuntan hacia adentro y se verifican en cada cambio.

```
src/
├── app/             Rutas de Next.js (solo componen)
├── server/          Raíz de composición, caché, Server Actions y requireAdmin()
├── proxy.ts         Encabezados del panel (CSP con nonce, noindex)
├── modules/
│   ├── catalog/     Productos, condición, ofertas, precio vigente, escrituras del panel y fotos
│   ├── ordering/    Carrito y pedido por WhatsApp (sin registro)
│   ├── quotes/      Cotizaciones con la prueba de aceptación
│   └── identity/    Ingreso al panel
└── shared/
    ├── kernel/      Pesos, fechas de Colombia, Result (sin dependencias)
    ├── ui/          Tokens y componentes base
    ├── config/      Datos del negocio, rutas de la tienda y del panel
    └── infrastructure/  Reloj, variables de entorno y cliente de PostgreSQL
supabase/
├── migrations/      Esquema `tienda`, rol `tienda_app`, RLS y funciones del panel
└── seed.sql         Catálogo inicial real: 8 categorías y 33 productos (idempotente)
```

Guía completa: [docs/architecture/README.md](docs/architecture/README.md).

## Despliegue

Plataforma recomendada: Vercel (ver [ADR-0002](docs/adr/0002-react-con-nextjs.md)).

1. Variables de entorno de producción: están en `.env.example`, con lo que hace cada una y cuáles son secretas. Se validan al arrancar: si falta una obligatoria, el servidor no arranca. En Vercel la producción se detecta sola (`VERCEL_ENV`); si se autoaloja, agrega `APP_ENV=production`.
2. Las vistas previas de Vercel usan su propia URL si no se define `NEXT_PUBLIC_SITE_URL`; sin `DATABASE_URL` usan la memoria.
3. **Catálogo inicial**: aplica las migraciones de `supabase/migrations` en orden y corre una vez `supabase/seed.sql` (8 categorías y 33 productos reales; precios de referencia, ver [catálogo inicial](docs/product/catalogo-inicial.md)). Volver a correrlo devuelve esos productos a sus datos iniciales.
4. **Subir videos como archivo desde el panel (opcional)**: los pasos están en el [ADR-0023](docs/adr/0023-subida-de-videos-desde-el-panel.md).

## Documentación

- [docs/README.md](docs/README.md): índice de toda la documentación.
- [PRODUCT.md](PRODUCT.md) y [DESIGN.md](DESIGN.md): producto y sistema de diseño aprobado.
- [docs/roadmap.md](docs/roadmap.md): fases, pendientes del cliente y deuda técnica.
- [CONTRIBUTING.md](CONTRIBUTING.md): cómo trabajar en el proyecto.

## Estado

En producción en [jorgehrestrepo.com](https://jorgehrestrepo.com). Los pedidos salen por WhatsApp y no se guardan. El trabajo pendiente está en [docs/roadmap.md](docs/roadmap.md).

## Licencia

Software propietario. Copyright (c) 2026 Luis Miguel Giraldo Hurtado. Todos los derechos reservados. Uso, copia o modificación solo con autorización escrita del autor; el cliente Jorge H. Restrepo tiene permiso de uso para su tienda. Ver [LICENSE](LICENSE).
