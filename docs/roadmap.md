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

Pendiente de Fase 1:

- **Correo de cotizaciones** (C9): adaptador de correo (por ejemplo Resend) en lugar de la bandeja en memoria. Mientras tanto, en producción el formulario no se muestra (contacto invita a escribir al correo o por WhatsApp); al conectarlo se quita `src/server/quotes.ts`.
- **Política de tratamiento de datos**: página con el texto real del cliente; el formulario ya pide la autorización y el enlace del pie lleva a contacto, como en el prototipo.
- **Redes sociales**: perfiles reales. Los botones Instagram, Facebook y TikTok y el enlace del pie están como en el prototipo y llevan a contacto.
- Medir el largo del enlace de WhatsApp con 30 líneas en el carrito (puede pasar de 15 KB) y, si hace falta, acotar el mensaje.

## Fase 2. Persistencia

- Base de datos PostgreSQL (recomendado Supabase) con el esquema de la sección 4; ADR propio.
- Adaptadores de repositorio que pasen las pruebas de contrato.
- Imágenes en almacenamiento con tamaño y fondo consistentes (sección 4.2).
- Invalidación de caché con `updateTag(CATALOG_CACHE_TAG)` en las Server Actions que guardan.
- **Antes de recibir pedidos reales**: límite de frecuencia por IP con contador en la base de datos, deduplicación de pedidos repetidos y reglas de firewall en el hosting ([ADR-0013](adr/0013-proteccion-de-la-superficie-publica.md)).
- Proyecto de pruebas `integration` contra PostgreSQL (fuera de `npm test`), que corra los contratos de los repositorios.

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

## Deuda técnica registrada

Buscar `ponytail:` en el código para ver las simplificaciones con techo conocido:

- Pedidos y catálogo en memoria (se resuelve en la fase 2).
- Filtro del catálogo en memoria (suficiente hasta unos miles de productos).
- Logo recreado (fase 1, al recibir el archivo).
- La primera visita a una ficha o categoría inexistente responde 200 con `noindex` (también a buscadores) y las siguientes 404, por el prerender parcial ([ADR-0006](adr/0006-renderizado-y-cache.md)). Revisar si Next.js ofrece una salida mejor al conectar la base de datos.
- Las fechas del catálogo de ejemplo se calculan al arrancar cada proceso; en una demostración de varios días, la ficha prerenderizada y el mensaje pueden diferir hasta que la caché se renueve (máximo una hora).
