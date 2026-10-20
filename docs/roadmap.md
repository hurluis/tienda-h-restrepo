# Hoja de ruta

Fases de construcción. Cada fase termina con `npm run verify` y `npm run test:e2e` en verde y su ADR si tomó decisiones nuevas.

## Fase 0. Base de arquitectura (hecha)

- Next.js 16 + React 19 + TypeScript estricto, Clean Architecture por módulos ([ADR-0002](adr/0002-react-con-nextjs.md), [ADR-0003](adr/0003-clean-architecture-monolito-modular.md)).
- Reglas de dependencia automáticas, ESLint, Prettier, hooks de git e integración continua.
- Módulo **catálogo**: producto, condición, promociones con fecha, precio vigente en hora de Colombia, filtros, destacado, alternativas por condición. Repositorios en memoria con el catálogo de ejemplo.
- Módulo **pedidos**: pedido con número, estados, líneas con precio copiado, mensaje de WhatsApp, registro antes de abrir el chat. El registro, el número y los estados se retiraron después: los pedidos salen por WhatsApp y no se guardan ([ADR-0019](adr/0019-pedidos-solo-por-whatsapp.md)).
- Esqueleto de interfaz para probar las capas de punta a punta: inicio, catálogo con filtros por URL, páginas por categoría, ficha con pedido por WhatsApp, sitemap, robots y datos estructurados.
- Encabezados de seguridad, configuración estricta en producción y tope a los pedidos en memoria ([ADR-0013](adr/0013-proteccion-de-la-superficie-publica.md)).
- Pruebas: núcleo, interfaz, contratos de puertos (también sobre los dobles), integración entre módulos, Server Action y extremo a extremo (móvil y escritorio).
- Auditorías independientes de arquitectura, pruebas y seguridad, con sus hallazgos corregidos o registrados aquí.

## Fase 1. Interfaz aprobada completa (hecha)

El prototipo aprobado ([docs/design/prototipo-aprobado](design/prototipo-aprobado)) está en React con las correcciones del cliente ([ADR-0016](adr/0016-correcciones-del-cliente.md)) y siguiendo [DESIGN.md](../DESIGN.md):

- Encabezado claro con buscador, Cómo llegar, Ofertas y carrito con contador; menú lateral en celular; botón flotante de WhatsApp y volver arriba.
- Inicio con destacado, carrusel de ofertas, categorías en círculos, recién llegados, compra por condición y "Visita la tienda" con mapa.
- Catálogo con panel lateral de filtros (escritorio), hoja de filtros (celular), accesos rápidos, orden y filtros activos.
- Ficha con galería, selector de condición, cantidad, pedido por WhatsApp, agregar al carrito, garantías, barra fija en celular y relacionados.
- Carrito en cookie ([ADR-0017](adr/0017-carrito-en-cookie.md)) con envío del pedido completo por WhatsApp.
- Contacto con cotización por correo, WhatsApp y ubicación.

- Términos y condiciones (`/terminos`, Ley 1480 de 2011) y Política de privacidad (`/privacidad`, Ley 1581 de 2012), enlazados en el pie e incluidos en el sitemap; aviso de aceptación al entrar con dos casillas separadas y cookie con la versión de cada documento; formulario de cotización con dos aceptaciones y su prueba guardada.

Pendiente de Fase 1:

- **Correo de cotizaciones** (C9): adaptador de correo (por ejemplo Resend) que avise al negocio de cada solicitud. Las solicitudes ya se guardan en la base de datos (ADR-0018) y el formulario se muestra en producción.
- **Datos legales del dueño**: NIT y razón social en `STORE.legal` (`src/shared/config/store.ts`); mientras sean `null`, esas líneas no aparecen. Revisión de los Términos y la Política por un abogado.
- **Redes sociales**: perfiles reales. Los botones Instagram, Facebook y TikTok y el enlace del pie están como en el prototipo y llevan a contacto.
- Medir el largo del enlace de WhatsApp con 30 líneas en el carrito (puede pasar de 15 KB) y, si hace falta, acotar el mensaje.

## Fase 2. Persistencia (en curso)

Hecho ([ADR-0018](adr/0018-postgresql-en-supabase.md)):

- PostgreSQL en Supabase (us-east-1) por el pooler en modo transacción con postgres.js; esquema propio `tienda`, RLS en todas las tablas y rol `tienda_app` de mínimo privilegio. Migraciones en `supabase/migrations`, catálogo de ejemplo en `supabase/seed.sql`.
- Adaptadores de catálogo y cotizaciones, que pasan las pruebas de contrato. `DATABASE_URL` obligatoria en producción; sin ella, memoria. Los pedidos ya no se guardan: sus tablas se retiraron ([ADR-0019](adr/0019-pedidos-solo-por-whatsapp.md)), y con ellas la función `tienda.place_order` y la deduplicación de pedidos que estaban pendientes.
- Fotos de los productos en la base, reducidas en el navegador a 1200 × 1200 px con fondo blanco (sección 4.2), y caché pública invalidada con `updateTag(CATALOG_CACHE_TAG)` al guardar desde el panel ([ADR-0020](adr/0020-panel-de-administracion.md)).
- Proyecto de pruebas `integration` (`npm run test:integration`) contra la base aparte `tienda_pruebas`, fuera de `npm test`.

Pendiente:

- Copiar `DATABASE_URL` (la del rol `tienda_app`, que está en `.env.local`) a las variables de Vercel **solo en el entorno Production**: las vistas previas, sin ella, usan la memoria y no escriben en la base real. Mientras `.env.local` tenga esa URL, las cotizaciones que se envíen y lo que se guarde en el panel desde el equipo de desarrollo quedan en producción.
- Activar "Enforce SSL" en Supabase (Database → SSL) y validar el certificado en el cliente (hoy cifra sin validar). **Obligatorio antes de abrir el panel en producción**: la contraseña del ingreso pasa por esa conexión ([ADR-0020](adr/0020-panel-de-administracion.md)).
- Probar los adaptadores como `tienda_app` (con RLS) en las pruebas de integración: hoy corren como dueño de la base de pruebas y los permisos se revisan aparte.
- **Antes de abrir la tienda al público**: límite de frecuencia por IP para la cotización (`requestQuoteAction`), con el contador en la base de datos y la IP como hash con sal, y reglas de firewall en el hosting para todo POST y para `/producto/*`, `/catalogo/*` y `/carrito` ([ADR-0013](adr/0013-proteccion-de-la-superficie-publica.md)). Los pedidos ya no escriben en la base, pero sus acciones siguen consultando el catálogo y las cubre el firewall.
- Correr `npm run test:integration` en CI con una base de pruebas propia (secreto `DATABASE_URL_TEST`).

## Fase 3. Panel de administración y seguridad (hecha)

Hecho ([ADR-0020](adr/0020-panel-de-administracion.md)):

- Ruta oculta `/trastienda-k7m2q9` (distinta de la del prototipo), sin enlaces desde la tienda, fuera del sitemap y de robots.txt, con `noindex`. Rutas en `src/shared/config/panel-routes.ts`.
- Ingreso de dos usuarios separados (dueño y desarrollador) en `tienda.admin_users`; quitar un acceso es borrar su fila. Módulo `identity`.
- Contraseñas con bcrypt de costo 12, verificadas dentro de la base (`pgcrypto`); la tienda nunca ve el hash.
- Límite de intentos por (correo, origen) desde el 5.º fallo, con bloqueo de 1, 2, 4… minutos hasta 1 hora, y por origen 30 minutos tras 20 fallos; sin bloqueo solo por correo. Las llaves del contador son hashes con sal.
- Sesión de 12 horas (2 sin uso) con token aleatorio del que la base guarda solo el sha256; cookie `__Secure-jhr-panel` `HttpOnly`, `Secure`, `SameSite=Strict` y con la ruta del panel. `requireAdmin()` en cada página y cada acción, y la base vuelve a validar la sesión en cada escritura (funciones `security definer`; `tienda_app` no tiene permisos sobre las tablas del panel).
- CSP con nonce y `strict-dynamic`, `X-Robots-Tag: noindex, nofollow` y `Cache-Control: private, no-store` solo en el panel (`src/proxy.ts`).
- Requisitos A1–A4, A6, A7 y A9–A13: lista con búsqueda, filtros y edición rápida de precio, visible/oculto, agotado y destacado; crear con solo nombre, precio, categoría y foto; editor por secciones (precio, estado, condición, destacado con fecha, oferta con vista previa o quitarla, financiamiento, fotos y datos); descuento a varios productos o a toda una categoría con vista previa, o quitarlo, en una sola escritura. Reglas del dominio: [ADR-0014](adr/0014-reglas-del-producto-para-el-panel.md).
- Fotos validadas por su firma y tamaño (hasta 1,5 MB), guardadas en `tienda.product_photos` y servidas en `/fotos/<uuid>` con caché inmutable.
- Sin base de datos, el panel funciona en memoria con la cuenta de demostración (`PANEL_DEMO_EMAIL` y `PANEL_DEMO_PASSWORD`), prohibida en producción.

Quedó fuera:

- Historial de pedidos (A8) y la sugerencia de pasar a agotado una pieza única al atender su pedido (parte de C15): los pedidos no se guardan ([ADR-0019](adr/0019-pedidos-solo-por-whatsapp.md)). El dueño marca agotado desde el panel.
- Cambio de contraseña y recuperación por correo: hoy se calcula un hash nuevo en el equipo del desarrollador y se actualiza la fila de `tienda.admin_users` en Supabase.
- Ver las cotizaciones en el panel: hasta que llegue el aviso por correo (C9), se consultan en Supabase.

Datos del negocio confirmados por el dueño (2026-10-20): dirección Carrera 70A # 43-29, Medellín; teléfono y WhatsApp de pedidos 305 295 1039 (`WHATSAPP_BUSINESS_NUMBER=573052951039` en las variables de producción); correo torresrestrepo.05@gmail.com.

Pendiente de Fase 3:

- Activar "Enforce SSL" y validar el certificado antes de abrir el panel en producción (ver Fase 2).
- Correr `npm run test:integration` con las migraciones del panel (`20261020083000` a `20261020083200`) contra `tienda_pruebas`. Las migraciones se verificaron en producción dentro de una transacción revertida, pero la suite de integración del panel todavía no ha corrido contra una base real.
- Limpieza de fotos huérfanas (las que se suben y no terminan en ningún producto): hoy es manual; si crecen, una tarea programada que borre las que ningún producto use en 7 días.

## Fase 4. Pagos en línea

- Pasarela (Wompi, ePayco o Mercado Pago) como adaptador de un puerto de pagos.
- Pedidos con `channel = "online"`, estado de pago y referencia; cliente invitado (nombre, celular, correo).

## Pendientes de confirmar con el cliente

| Tema                              | Hoy                                    | Decisión pendiente                                 |
| --------------------------------- | -------------------------------------- | -------------------------------------------------- |
| Horario                           | De ejemplo (lunes a viernes y sábados) | Horario real                                       |
| Logo                              | Recreación vectorial                   | Archivo original                                   |
| Redondeo de precios con descuento | A la centena más cercana               | Confirmar (el prototipo redondeaba a miles)        |
| Varios destacados                 | Se muestra uno, el más reciente        | Uno a la vez o carrusel (sección 2.4)              |
| Catálogo y fotos reales           | 30 productos de ejemplo con renders 3D | Inventario real, que el dueño carga desde el panel |
| Dominio                           | `http://localhost:3000`                | Dominio de producción para `NEXT_PUBLIC_SITE_URL`  |
| NIT y razón social                | `null` (no se muestran)                | Completar `STORE.legal`                            |
| Términos y Política de privacidad | Redactados según Ley 1480 y Ley 1581   | Revisión de un abogado                             |

## Deuda técnica registrada

Buscar `ponytail:` en el código para ver las simplificaciones con techo conocido:

- Sin `DATABASE_URL`, el catálogo (con lo que se guarde en el panel y sus fotos), las cotizaciones y el ingreso al panel (cuenta de demostración, sesiones y contadores de intentos) viven en memoria (solo desarrollo y pruebas; en producción la base es obligatoria).
- El cliente de PostgreSQL no encadena consultas (`max_pipeline: 0`) por un defecto con el pooler en modo transacción; por eso no se usa `sql.begin` (ADR-0018).
- Filtro del catálogo y de la lista del panel en memoria (suficiente hasta unos miles de productos).
- `tienda.admin_save_products` guarda hasta 500 productos por llamada: un descuento a una categoría más grande fallaría. Si el catálogo crece, partir en lotes y aceptar que el descuento deje de ser todo o nada.
- Las fotos que se suben y no terminan en ningún producto quedan huérfanas en la base; la limpieza es manual ([ADR-0020](adr/0020-panel-de-administracion.md)).
- Al leer, un producto que no cumple el dominio se omite y solo se avisa en los registros. El panel valida antes de guardar; solo una edición a mano en Supabase lo produciría.
- El segmento del panel se repite en el `matcher` de `src/proxy.ts` y en la expresión de `next.config.ts`, que no admiten variables: si cambia `PANEL_SEGMENT`, cambian los tres.
- Logo recreado (fase 1, al recibir el archivo).
- La primera visita a una ficha o categoría inexistente responde 200 con `noindex` (también a buscadores) y las siguientes 404, por el prerender parcial ([ADR-0006](adr/0006-renderizado-y-cache.md)). Revisar si Next.js ofrece una salida mejor al conectar la base de datos.
- En memoria, las fechas del catálogo de ejemplo se calculan al arrancar cada proceso; en una demostración de varios días, la ficha prerenderizada y el mensaje pueden diferir hasta que la caché se renueve (máximo una hora). En la base de datos esas fechas son absolutas (2026-10-19) y las ofertas de ejemplo vencen en noviembre de 2026.
