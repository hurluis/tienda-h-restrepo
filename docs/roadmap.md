# Hoja de ruta

Fases de construcción. Cada fase termina con `npm run verify` y `npm run test:e2e` en verde y su ADR si tomó decisiones nuevas.

## Fase 0. Base de arquitectura (hecha)

- Next.js 16 + React 19 + TypeScript estricto, Clean Architecture por módulos ([ADR-0002](adr/0002-react-con-nextjs.md), [ADR-0003](adr/0003-clean-architecture-monolito-modular.md)).
- Reglas de dependencia automáticas, ESLint, Prettier, hooks de git e integración continua.
- Módulo **catálogo**: producto, condición, promociones con fecha, precio vigente en hora de Colombia, filtros, destacado, alternativas por condición. Repositorios en memoria con el catálogo de ejemplo.
- Módulo **pedidos**: pedido con número, estados, líneas con precio copiado, mensaje de WhatsApp, registro antes de abrir el chat.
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
- Adaptadores de catálogo, pedidos (número con secuencia; pedido y líneas en una sola sentencia) y cotizaciones, que pasan las pruebas de contrato. `DATABASE_URL` obligatoria en producción; sin ella, memoria.
- Proyecto de pruebas `integration` (`npm run test:integration`) contra la base aparte `tienda_pruebas`, fuera de `npm test`.

Pendiente:

- Copiar `DATABASE_URL` (la del rol `tienda_app`, que está en `.env.local`) a las variables de Vercel **solo en el entorno Production**: las vistas previas, sin ella, usan la memoria y no escriben en la base real. Mientras `.env.local` tenga esa URL, lo que se pida desde el equipo de desarrollo queda en producción.
- Activar "Enforce SSL" en Supabase (Database → SSL) y validar el certificado en el cliente (hoy cifra sin validar).
- Endurecer el registro de pedidos con una función `tienda.place_order` (`security definer`) que valide líneas y total, y quitar a `tienda_app` el `INSERT` directo (hoy, con su credencial, se podrían agregar líneas a un pedido existente).
- Probar los adaptadores como `tienda_app` (con RLS) en las pruebas de integración: hoy corren como dueño de la base de pruebas y los permisos se revisan aparte.
- Imágenes en almacenamiento con tamaño y fondo consistentes (sección 4.2).
- Invalidación de caché con `updateTag(CATALOG_CACHE_TAG)` en las Server Actions que guardan (llega con el panel).
- **Antes de recibir pedidos reales**: límite de frecuencia por IP con contador en la base de datos, deduplicación de pedidos repetidos y reglas de firewall en el hosting ([ADR-0013](adr/0013-proteccion-de-la-superficie-publica.md)).
- Correr `npm run test:integration` en CI con una base de pruebas propia (secreto `DATABASE_URL_TEST`).

## Fase 3. Panel de administración y seguridad

- Ruta oculta, ingreso de dos usuarios (dueño y desarrollador), sesión validada en el servidor en cada acción.
- Requisitos A1 a A13: crear y editar productos, visible/agotado, condición, destacado con fecha, descuentos con vista previa, financiamiento, descuento por categoría, historial de pedidos con cambio de estado. Reglas ya fijadas por el dominio: [ADR-0014](adr/0014-reglas-del-producto-para-el-panel.md).
- Seguridad de la sección 3.1: contraseñas con bcrypt o argon2, sesión validada en el servidor en cada acción con un `requireAdmin()` en `src/server`, límite de intentos por cuenta **e IP** con retardo progresivo (solo por cuenta permitiría bloquear al dueño a propósito), cookies HttpOnly/Secure/SameSite=Strict, `noindex` y CSP con nonce solo en el panel, una ruta secreta distinta de la del prototipo.
- Lecturas del panel separadas de las públicas en caché: nunca leer la sesión dentro de `"use cache"`.
- Al marcar como atendido un pedido de una pieza única, ofrecer pasar el producto a agotado (C15).

## Fase 4. Pagos en línea

- Pasarela (Wompi, ePayco o Mercado Pago) como adaptador de un puerto de pagos.
- Pedidos con `channel = "online"`, estado de pago y referencia; cliente invitado (nombre, celular, correo).

## Pendientes de confirmar con el cliente

| Tema                              | Hoy                                              | Decisión pendiente                                |
| --------------------------------- | ------------------------------------------------ | ------------------------------------------------- |
| Datos del negocio                 | Dirección, teléfono, correo y horario de ejemplo | Datos reales                                      |
| Número de WhatsApp                | Vacío (el cliente elige el contacto)             | Número del negocio                                |
| Logo                              | Recreación vectorial                             | Archivo original                                  |
| Redondeo de precios con descuento | A la centena más cercana                         | Confirmar (el prototipo redondeaba a miles)       |
| Varios destacados                 | Se muestra uno, el más reciente                  | Uno a la vez o carrusel (sección 2.4)             |
| Catálogo y fotos reales           | 30 productos de ejemplo con renders 3D           | Inventario real                                   |
| Dominio                           | `http://localhost:3000`                          | Dominio de producción para `NEXT_PUBLIC_SITE_URL` |
| NIT y razón social                | `null` (no se muestran)                          | Completar `STORE.legal`                           |
| Términos y Política de privacidad | Redactados según Ley 1480 y Ley 1581             | Revisión de un abogado                            |

## Deuda técnica registrada

Buscar `ponytail:` en el código para ver las simplificaciones con techo conocido:

- Sin `DATABASE_URL`, pedidos, catálogo y cotizaciones viven en memoria (solo desarrollo y pruebas; en producción la base es obligatoria).
- El cliente de PostgreSQL no encadena consultas (`max_pipeline: 0`) por un defecto con el pooler en modo transacción; por eso no se usa `sql.begin` (ADR-0018).
- Filtro del catálogo en memoria (suficiente hasta unos miles de productos).
- Logo recreado (fase 1, al recibir el archivo).
- La primera visita a una ficha o categoría inexistente responde 200 con `noindex` (también a buscadores) y las siguientes 404, por el prerender parcial ([ADR-0006](adr/0006-renderizado-y-cache.md)). Revisar si Next.js ofrece una salida mejor al conectar la base de datos.
- En memoria, las fechas del catálogo de ejemplo se calculan al arrancar cada proceso; en una demostración de varios días, la ficha prerenderizada y el mensaje pueden diferir hasta que la caché se renueve (máximo una hora). En la base de datos esas fechas son absolutas (2026-10-19) y las ofertas de ejemplo vencen en noviembre de 2026.
