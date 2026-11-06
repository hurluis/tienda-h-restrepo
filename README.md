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

El dueño y el desarrollador administran el catálogo en `/trastienda-k7m2q9`: lista de productos con edición rápida, crear y editar productos con sus fotos y videos, condición, ofertas, destacado, financiamiento y descuentos a varios productos o a una categoría. La ruta no se enlaza desde la tienda ni aparece en el sitemap; la seguridad está en el ingreso y en la sesión, que validan el servidor y la base de datos en cada acción ([ADR-0020](docs/adr/0020-panel-de-administracion.md)).

**En desarrollo, sin base de datos:**

1. En `.env.local`, deja `DATABASE_URL` vacía y define `PANEL_DEMO_EMAIL` y `PANEL_DEMO_PASSWORD` (16 caracteres o más; no reutilices una contraseña real ni las del prototipo).
2. Corre `npm run dev` y entra en http://localhost:3000/trastienda-k7m2q9/ingreso con esa cuenta.

Todo lo que guardes queda en la memoria del proceso y se pierde al reiniciar. La cuenta de demostración solo se acepta sin `DATABASE_URL` y fuera de producción: con base de datos, o en producción, la configuración se rechaza al arrancar. Sin ella, el ingreso siempre falla.

**Con base de datos:** se ingresa con las cuentas reales, que viven en `tienda.admin_users` (contraseña con bcrypt de costo 12, verificada dentro de la base). Se crean fuera de las migraciones, con el hash calculado en el equipo del desarrollador; para quitar un acceso se borra su fila. El panel no tiene cambio de contraseña ni recuperación por correo: se calcula un hash nuevo y se actualiza la fila en Supabase.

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
│   └── identity/    Ingreso al panel: cuentas, sesión y límite de intentos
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

1. Variables de entorno de producción (validadas al arrancar, ver `.env.example`): `NEXT_PUBLIC_SITE_URL` con https, `WHATSAPP_BUSINESS_NUMBER` (el del negocio: `573052951039`) y `DATABASE_URL` (la del rol `tienda_app`, que está en `.env.local`; es secreta). En Vercel la producción se detecta sola (`VERCEL_ENV`); si se autoaloja, agrega `APP_ENV=production`. Sin ellas el servidor no arranca. `PANEL_DEMO_EMAIL` y `PANEL_DEMO_PASSWORD` nunca se definen en Vercel: en producción el servidor no arranca con ellas. Opcional: `SUPABASE_SERVICE_ROLE_KEY`, la clave de servicio de Supabase, solo servidor y solo en Production, para que el panel pueda subir videos como archivo (se recomienda una llave secreta propia `sb_secret_…` de nombre `tienda-videos`, que se revoca por separado; sin ella el panel sigue aceptando enlaces de YouTube, Vimeo o del almacenamiento, [ADR-0023](docs/adr/0023-subida-de-videos-desde-el-panel.md)). El panel no necesita más variables ni secretos.
2. Las vistas previas de Vercel usan su propia URL si no se define `NEXT_PUBLIC_SITE_URL`; sin `DATABASE_URL` usan la memoria.
3. **Antes de abrir el panel en producción**: activa "Enforce SSL" en Supabase (Database → SSL). El cliente ya valida el certificado contra la raíz de Supabase ([ADR-0018](docs/adr/0018-postgresql-en-supabase.md), [ADR-0020](docs/adr/0020-panel-de-administracion.md)).
4. **Antes de abrir la tienda al público**: aplica el límite de frecuencia de la cotización y las reglas de firewall de [ADR-0013](docs/adr/0013-proteccion-de-la-superficie-publica.md), y completa el NIT y la razón social en `src/shared/config/store.ts`.
5. **Catálogo inicial**: aplica las migraciones de `supabase/migrations` en orden y corre una vez `supabase/seed.sql` (8 categorías y 33 productos reales; precios de referencia, ver [catálogo inicial](docs/product/catalogo-inicial.md)). Volver a correrlo devuelve esos productos a sus datos iniciales.
6. **Subir videos como archivo desde el panel (opcional)**: corre `supabase/migrations/20261105120000_tienda_bucket_videos.sql` en el SQL Editor de Supabase (crea el bucket público `videos`, con tope de 50 MB) y define `SUPABASE_SERVICE_ROLE_KEY` en Vercel Production. Pasos completos en el [ADR-0023](docs/adr/0023-subida-de-videos-desde-el-panel.md).

## Documentación

- [docs/README.md](docs/README.md): índice de toda la documentación.
- [PRODUCT.md](PRODUCT.md) y [DESIGN.md](DESIGN.md): producto y sistema de diseño aprobado.
- [docs/roadmap.md](docs/roadmap.md): fases, pendientes del cliente y deuda técnica.
- [CONTRIBUTING.md](CONTRIBUTING.md): cómo trabajar en el proyecto.

## Estado

Fases 0, 1 y 3 terminadas (arquitectura, interfaz aprobada con Términos y Política de privacidad, y panel de administración). Fase 2 en curso: la base de datos en Supabase ya está conectada; faltan la validación del certificado de la conexión ("Enforce SSL"), obligatoria antes de abrir el panel, y la protección contra abuso de la cotización. Los pedidos salen por WhatsApp y no se guardan. El catálogo inicial son 33 productos reales con precios de referencia que el dueño debe confirmar ([docs/product/catalogo-inicial.md](docs/product/catalogo-inicial.md)); los datos de contacto, el NIT y el logo son los reales. Detalle en [docs/roadmap.md](docs/roadmap.md).

## Licencia

Software propietario. Copyright (c) 2026 Luis Miguel Giraldo Hurtado. Todos los derechos reservados. Uso, copia o modificación solo con autorización escrita del autor; el cliente Jorge H. Restrepo tiene permiso de uso para su tienda. Ver [LICENSE](LICENSE).
