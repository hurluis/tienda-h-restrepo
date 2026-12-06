# Hoja de ruta

Fases de construcción. Cada fase termina con `npm run verify` y `npm run test:e2e` en verde y su ADR si tomó decisiones nuevas.

## Fase 0. Base de arquitectura (hecha)

- Next.js 16 + React 19 + TypeScript estricto, Clean Architecture por módulos ([ADR-0002](adr/0002-react-con-nextjs.md), [ADR-0003](adr/0003-clean-architecture-monolito-modular.md)).
- Reglas de dependencia automáticas, ESLint, Prettier, hooks de git e integración continua.
- Módulo **catálogo**: producto, condición, promociones con fecha, precio vigente en hora de Colombia, filtros, destacado y grupos de variantes administrados desde el panel ([ADR-0024](adr/0024-variantes-de-producto-administradas-desde-el-panel.md)). Repositorios en memoria con el catálogo de ejemplo (hoy, el catálogo de demostración: [ADR-0021](adr/0021-videos-categorias-y-condiciones.md)).
- Módulo **pedidos**: pedido con número, estados, líneas con precio copiado, mensaje de WhatsApp, registro antes de abrir el chat. El registro, el número y los estados se retiraron después: los pedidos salen por WhatsApp y no se guardan ([ADR-0019](adr/0019-pedidos-solo-por-whatsapp.md)).
- Esqueleto de interfaz para probar las capas de punta a punta: inicio, catálogo con filtros por URL, páginas por categoría, ficha con pedido por WhatsApp, sitemap, robots y datos estructurados.
- Encabezados de seguridad, configuración estricta en producción y tope a los pedidos en memoria ([ADR-0013](adr/0013-proteccion-de-la-superficie-publica.md)).
- Pruebas: núcleo, interfaz, contratos de puertos (también sobre los dobles), integración entre módulos, Server Action y extremo a extremo (móvil y escritorio).
- Auditorías independientes de arquitectura, pruebas y seguridad, con sus hallazgos corregidos o registrados aquí.

## Fase 1. Interfaz aprobada completa (hecha)

El prototipo aprobado ([docs/design/prototipo-aprobado](design/prototipo-aprobado)) está en React con las correcciones del cliente ([ADR-0016](adr/0016-correcciones-del-cliente.md)) y siguiendo [DESIGN.md](../DESIGN.md):

- Encabezado claro con buscador, Contacto, Ofertas y carrito con contador; menú lateral en celular; botón flotante de WhatsApp y volver arriba.
- Inicio con destacado, carrusel de ofertas, categorías en círculos, productos disponibles de mayor precio vigente, compra por condición y "Visita la tienda" con mapa.
- Catálogo con panel lateral de filtros (escritorio), hoja de filtros (celular), accesos rápidos, orden y filtros activos.
- Ficha con galería, selector de condición, cantidad, pedido por WhatsApp, agregar al carrito, garantías, barra fija en celular y relacionados.
- Carrito en cookie ([ADR-0017](adr/0017-carrito-en-cookie.md)) con envío del pedido completo por WhatsApp.
- Contacto con cotización por correo, WhatsApp y ubicación.

- Términos y condiciones (`/terminos`, Ley 1480 de 2011) y Política de privacidad (`/privacidad`, Ley 1581 de 2012), enlazados en el pie e incluidos en el sitemap; aceptación al enviar un pedido por WhatsApp (2026-12-04), con dos casillas separadas, exigida también por el servidor y guardada en la misma cookie con la versión de cada documento; navegación libre y GA4 desde la primera visita, explicado en la Política (sección Cookies); formulario de cotización con dos aceptaciones y su prueba guardada.

Pendiente de Fase 1:

- **Correo de cotizaciones** (C9): adaptador de correo (por ejemplo Resend) que avise al negocio de cada solicitud. Las solicitudes ya se guardan en la base de datos (ADR-0018) y el formulario se muestra en producción.
- **Revisión de los Términos y la Política por un abogado.** Los datos legales ya están: NIT 70322539-4 y titular Jorge Humberto Restrepo Marulanda (persona natural) en `STORE.legal`.
- **Redes sociales**: perfiles reales. Los botones Instagram, Facebook y TikTok y el enlace del pie están como en el prototipo y llevan a contacto.
- Medir el largo del enlace de WhatsApp con 30 líneas en el carrito (puede pasar de 15 KB) y, si hace falta, acotar el mensaje.

## Fase 2. Persistencia (en curso)

Hecho ([ADR-0018](adr/0018-postgresql-en-supabase.md)):

- PostgreSQL en Supabase (us-east-1) por el pooler en modo transacción con postgres.js; esquema propio `tienda`, RLS en todas las tablas y rol `tienda_app` de mínimo privilegio. Migraciones en `supabase/migrations`, catálogo inicial real en `supabase/seed.sql` (el de ejemplo se retiró: [ADR-0021](adr/0021-videos-categorias-y-condiciones.md)).
- Adaptadores de catálogo y cotizaciones, que pasan las pruebas de contrato. `DATABASE_URL` obligatoria en producción; sin ella, memoria. Los pedidos ya no se guardan: sus tablas se retiraron ([ADR-0019](adr/0019-pedidos-solo-por-whatsapp.md)), y con ellas la función `tienda.place_order` y la deduplicación de pedidos que estaban pendientes.
- Fotos de los productos en la base, reducidas en el navegador a 1200 × 1200 px con fondo blanco (sección 4.2), y caché pública invalidada con `updateTag(CATALOG_CACHE_TAG)` al guardar desde el panel ([ADR-0020](adr/0020-panel-de-administracion.md)).
- Proyecto de pruebas `integration` (`npm run test:integration`) contra la base aparte `tienda_pruebas`, fuera de `npm test`.

Pendiente:

- Copiar `DATABASE_URL` (la del rol `tienda_app`, que está en `.env.local`) a las variables de Vercel **solo en el entorno Production**: las vistas previas, sin ella, usan la memoria y no escriben en la base real. Mientras `.env.local` tenga esa URL, las cotizaciones que se envíen y lo que se guarde en el panel desde el equipo de desarrollo quedan en producción.
- Activar "Enforce SSL" en Supabase (Database → SSL). **Obligatorio antes de abrir el panel en producción**: la contraseña del ingreso pasa por esa conexión ([ADR-0020](adr/0020-panel-de-administracion.md)). El cliente ya valida el certificado contra la raíz de Supabase desde el 2026-11-05 (ver más abajo).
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

Datos del negocio confirmados por el dueño (2026-10-20): dirección Carrera 70A # 43-29, Medellín; teléfono y WhatsApp de pedidos 305 295 1039 (`WHATSAPP_BUSINESS_NUMBER=573052951039` en las variables de producción); correo torresrestrepo.05@gmail.com; NIT 70322539-4 y titular Jorge Humberto Restrepo Marulanda; logotipo oficial (originales en `docs/brand`).

Pendiente de Fase 3:

- Activar "Enforce SSL" antes de abrir el panel en producción (ver Fase 2). El certificado ya se valida en el cliente.
- Correr `npm run test:integration` con las migraciones del panel (`20261020083000` a `20261020083200`) contra `tienda_pruebas`. Las migraciones se verificaron en producción dentro de una transacción revertida, pero la suite de integración del panel todavía no ha corrido contra una base real.
- Limpieza de fotos huérfanas (las que se suben y no terminan en ningún producto): hoy es manual; si crecen, una tarea programada que borre las que ningún producto use en 7 días.

## Catálogo real, categorías y videos (hecho, 2026-10-26)

Hecho ([ADR-0021](adr/0021-videos-categorias-y-condiciones.md)):

- Catálogo de ensayo fuera (aplicado en Supabase): la migración `20261026135944_tienda_catalogo_de_ensayo_fuera.sql` borra los 30 productos de ejemplo (90 imágenes) y sus 5 categorías.
- Catálogo real inicial (cargado en Supabase): las 8 categorías del cliente y 33 productos (10 del primer lote y 23 de la carpeta de productos nuevos, cargados el 2026-10-31) con fotos WebP, en `supabase/seed.sql` (idempotente; el bloque "Productos nuevos" se puede correr solo). Precios y estados de referencia: [catálogo inicial](product/catalogo-inicial.md).
- Categorías vacías visibles: con los 33 productos solo "Equipos de oficina" queda sin productos (antes eran 4 de las 8); se muestran con un aviso y el botón de WhatsApp, con `noindex` y fuera del sitemap hasta que reciban uno. El círculo "Ofertas" y "Ofertas vigentes" solo aparecen si hay ofertas.
- Rótulos de condición del cliente: Nuevo, Reacondicionada (`like_new`) e Importada de segunda (`used`). Los códigos y las URL no cambiaron. La ficha dice "Sobre este artículo" y remitía al WhatsApp para confirmar estado y garantía; desde el 2026-11-05, en su lugar va el aviso de tarjetas.
- Videos de producto: hasta 6 por producto, de YouTube, de Vimeo o un archivo `.mp4`/`.webm` del almacenamiento público de Supabase; tabla `tienda.product_videos` (migración `20261026135933_tienda_videos.sql`), sección "Videos" del editor del panel y galería con fachada (sin peticiones a terceros hasta el clic).
- Catálogo de demostración para desarrollo y pruebas de extremo a extremo (`buildDemoCatalog`) y pruebas de integración en serie.

Requisitos del cliente que se cumplen con otros nombres, por decisión suya (el documento de requisitos no se edita):

| Requisito | Dice el documento                                          | Cómo se cumple hoy                                                           |
| --------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------- |
| C12       | Nuevo, Como nuevo o Segunda mano, con etiqueta visible     | Nuevo, Reacondicionada o Importada de segunda, en el catálogo y en la ficha  |
| C13       | Filtro por condición (Nuevo / Como nuevo / Segunda mano)   | El mismo filtro, con los rótulos nuevos y la misma URL (`?condicion=`)       |
| A6        | Marcar Nuevo, Como nuevo o Segunda mano y registrar estado | Sección "Condición" del editor, con los rótulos nuevos y "Estado del equipo" |
| C15       | Como nuevo y Segunda mano son piezas únicas                | Reacondicionada e Importada de segunda son piezas únicas                     |
| 2.3       | El mensaje de WhatsApp lleva el enlace al producto         | Sin enlace desde el 2026-11-02; la referencia identifica el producto         |

Pendiente:

- Confirmar con el dueño los precios y los estados de los 33 productos, cargar el inventario de "Equipos de oficina" y subir los videos. Detalle en la tabla de abajo y en el [catálogo inicial](product/catalogo-inicial.md).

## Usabilidad de la ficha y la navegación (hecho, 2026-10-27)

- Flecha "Volver" antes de las migas de pan: retrocede en el historial si la persona llegó navegando y, con un enlace directo, sube a la miga anterior (la categoría desde una ficha).
- Acceso del encabezado "Contacto" (con "Visítanos o escríbenos") en lugar de "Cómo llegar": la página reúne ubicación, correo y WhatsApp.
- Ficha: esqueleto de carga que reserva el espacio de la foto y el texto, y un indicador sobre la tarjeta mientras llega la página (`useLinkStatus`). El esqueleto se retiró el 2026-11-02: la ficha prerenderizada llega completa y el indicador de la tarjeta sigue ([ADR-0022](adr/0022-rendimiento-de-carga.md)).
- Galería: la foto pulsada se abre en un panel grande (no a pantalla completa) con miniaturas, lupa y pestañas "Imágenes" y "Videos"; dentro, pulsar la foto la acerca (sigue al puntero o se arrastra con el dedo), sin leyenda "Imagen ilustrativa."; las flechas dan la vuelta. Con una sola foto el escenario ocupa todo el ancho en escritorio (antes caía en la columna de miniaturas). El video se detiene al salir de la pantalla o de la página y no vuelve a sonar solo.
- "‹ Volver" con texto en las migas de pan de todas las páginas internas.
- Carrusel ("También te puede interesar", ofertas del inicio): las flechas solo aparecen si hay algo más que recorrer y no tienen tope.
- Corregido el desborde a 320 px de las tarjetas (`grid-template-columns: minmax(0, 1fr)`), que hacía fallar la prueba e2e desde el 26 de octubre.

Medidos el 2026-11-02 contra la base real en solo lectura ([ADR-0022](adr/0022-rendimiento-de-carga.md)): la ficha prerenderizada llega en 0,66 a 1,2 s en un celular con "Slow 4G".

## Catálogo unificado y precio en Inter (hecho, 2026-10-31)

- Catálogo real de 33 productos: a los 10 del primer lote se sumaron 23 de la carpeta del dueño (un duplicado y una ficha de familia no crean producto), con 52 fotos WebP nuevas. Tienen productos 7 de las 8 categorías; "Equipos de oficina" sigue vacía porque ninguna fuente trae artículos para ella. Detalle, descartes y pendientes por producto: [catálogo inicial](product/catalogo-inicial.md).
- La cifra del precio usa Inter 500 con cifras tabulares en toda la tienda y el panel; el resto sigue en Roboto ([ADR-0016](adr/0016-correcciones-del-cliente.md), historial 2026-10-31). CLS sin cambio; LCP igual en el inicio y la ficha, y unos 105 ms más en `/catalogo` con red "Slow 4G" (los 24 KB de la fuente).
- Videos verificados de punta a punta sin fallas (fachada sin terceros antes del clic, YouTube, Vimeo y MP4, detención al salir, panel, CSP y base). No hay videos reales cargados.

Descartado el 2026-11-02: una Inter reducida a cifras ya no se paga. Con las fotos en AVIF, bloquear Inter por completo cambia el LCP entre 0 y 30 ms ([ADR-0022](adr/0022-rendimiento-de-carga.md)).

## Mensajes sin enlace y tiempos de carga (hecho, 2026-11-02)

- Los mensajes de WhatsApp ya no llevan el enlace de la ficha, por decisión del dueño: ni el pedido (ficha, destacado, carrito) ni la pregunta por un agotado ([whatsapp.md](architecture/whatsapp.md)).
- Tiempos de carga medidos antes y después con el catálogo de demostración y con el real ([ADR-0022](adr/0022-rendimiento-de-carga.md)): fotos en AVIF y con `sizes` fieles, ficha sin `<Suspense>` (sin esqueleto), galería y filtros solo en sus páginas, primeras fotos del inicio de inmediato cuando no hay destacado ni ofertas, y las dos consultas del carrito a la vez. En celular con "Slow 4G", la ficha de papelería pasó de 2,47 a 1,16 s y el inicio real de 1,86 a 0,71 s.

Pendiente:

- Decidir con el dueño si el carrito reserva alto mientras carga (el pie de página quedaría bajo el primer pantallazo): hoy, con la base real y en escritorio, el pie se mueve al llegar el contenido (CLS 0,21).

## Correcciones del cliente antes de la vista previa (hecho, 2026-11-05)

- **Aviso de tarjetas** (corrección 1): debajo de los botones de la ficha se quitaron "El mensaje llega con el nombre, la referencia y el precio del producto.", "Puedes verlo en la tienda de Medellín antes de comprar." y "Antes de comprar te confirmamos por WhatsApp el estado y la garantía."; en su lugar, en la ficha y en el resumen del carrito, va el aviso informativo "Recibimos todas las tarjetas, débito y crédito." La página sigue sin cobrar ([ADR-0016](adr/0016-correcciones-del-cliente.md)).
- **Videos como archivo** (corrección 2): el panel sube MP4 o WebM de hasta 50 MB desde el celular o el computador, directo a Supabase Storage con una URL firmada, con barra de avance, cancelar y mensajes claros; sin la clave de servicio, el panel sigue aceptando enlaces ([ADR-0023](adr/0023-subida-de-videos-desde-el-panel.md)).
- **Horario fijo** (corrección 3): "Abierto 24/7" en el pie, "Visita la tienda", contacto y las páginas legales, sin cálculo de abierto o cerrado ([ADR-0016](adr/0016-correcciones-del-cliente.md)).
- **Certificado de la base validado**: la conexión con PostgreSQL valida el certificado del servidor contra la raíz de Supabase en lugar de solo cifrar ([ADR-0018](adr/0018-postgresql-en-supabase.md)).

Pendiente:

- **Videos como archivo** ([ADR-0023](adr/0023-subida-de-videos-desde-el-panel.md), sección de operación): (a) antes de correr la migración, ver en el SQL Editor, solo lectura, `select id, public, file_size_limit, allowed_mime_types from storage.buckets;` y `select policyname, cmd, roles, qual from pg_policies where schemaname = 'storage';` y confirmar que no hay un bucket `videos` privado ni políticas `select` abiertas sobre `storage.objects`; confirmar en Storage → Settings que el límite global de archivo sea de al menos 50 MB y en Project Settings → Data API que "Exposed schemas" no incluya `tienda`; correr `supabase/migrations/20261105120000_tienda_bucket_videos.sql` y verificar en Storage → Buckets que `videos` existe (público, 50 MB, MP4 y WebM): en la base equivocada la migración parece un éxito sin crear nada. (b) Crear la llave secreta `tienda-videos`, ponerla como `SUPABASE_SERVICE_ROLE_KEY` solo en Vercel Production, activar el tope de gasto y las alertas de uso al 80 % en Supabase, y hacer una prueba de humo de `/`, `/catalogo` y el panel justo tras el despliegue. (c) Hacer la primera subida real con un MP4 pequeño (el adaptador no se ha probado contra el Storage real) y un `HEAD` a su URL pública para anotar el `Content-Type` y las cabeceras de seguridad (`X-Content-Type-Options: nosniff`). Probar en un iPhone real qué formato entrega el selector de archivos.
- **Certificado**: activar "Enforce SSL" en Supabase y comprobar a mano, una vez, que la huella de la raíz de `supabase-ca.ts` coincide con el certificado que se descarga en Project Settings → Database → SSL Configuration.
- Confirmar con el dueño que "Abierto 24/7" es correcto también para la tienda física de la Carrera 70A.

## Errores en celular reportados por el dueño (hecho, 2026-11-06)

- Carruseles y círculos de categorías que se movían en diagonal: ahora solo se desplazan en horizontal. En celular, dos tarjetas y un asomo de la tercera.
- Última fila de tarjetas encima del elemento siguiente: las tarjetas dejan de usar `subgrid` (celda y tarjeta flexibles) y el pie deja espacio para los botones flotantes ([ADR-0016](adr/0016-correcciones-del-cliente.md), historial 2026-11-06). No se reprodujo aquí.
- Hoja de filtros: las casillas son un borrador y "Ver resultados" aplica una sola vez.
- Precio de ocho dígitos que se salía de la tarjeta a 1024px: la cifra se ajusta al ancho de la tarjeta.
- Logotipo oscurecido por el modo oscuro del celular: la página declara `color-scheme: only light`.

Pendiente:

- Que el dueño compruebe en su propio celular, después de publicar, el carrusel, la rejilla del inicio y del catálogo, el pie, los filtros y el logo con el modo oscuro del navegador activado. Probar también en un iPhone (Safari). Aquí solo se probó Chrome.
- Logo: el dueño eligió "Siempre claro" (sin variante oscura). Si su navegador, por ejemplo Samsung Internet con "modo oscuro para sitios web", sigue oscureciendo la página, la salida es desactivar esa opción del navegador; una variante del logotipo con contorno claro queda como último recurso.

## Fase 4. Pagos en línea

- Pasarela (Wompi, ePayco o Mercado Pago) como adaptador de un puerto de pagos.
- Pedidos con `channel = "online"`, estado de pago y referencia; cliente invitado (nombre, celular, correo).

## Pendientes de confirmar con el cliente

| Tema                               | Hoy                                        | Decisión pendiente                                             |
| ---------------------------------- | ------------------------------------------ | -------------------------------------------------------------- |
| Redondeo de precios con descuento  | A la centena más cercana                   | Confirmar (el prototipo redondeaba a miles)                    |
| Varios destacados                  | Se muestra uno, el más reciente            | Uno a la vez o carrusel (sección 2.4)                          |
| Dominio                            | `http://localhost:3000`                    | Dominio de producción para `NEXT_PUBLIC_SITE_URL`              |
| Términos y Política de privacidad  | Redactados según Ley 1480 y Ley 1581       | Revisión de un abogado                                         |
| Catálogo real cargado              | 33 productos, precios de referencia        | Confirmar o corregir precios (cotizar los de confianza baja)   |
| Estado de cada producto            | 28 Nuevo y 5 Importada de segunda          | Confirmar el estado de cada unidad                             |
| Definiciones de las condiciones    | Las de ADR-0021                            | Confirmación del dueño y revisión legal (Ley 1480)             |
| Fotos reales                       | De catálogo; la del MP 4001 dice "MP 5001" | Fotos de cada unidad usada (C14) y derechos de las de catálogo |
| Referencia de la guillotina        | `A4-12X10`, de la caja                     | Código interno del dueño, si lo hay                            |
| Inventario de "Equipos de oficina" | Sin productos                              | Que el dueño los cargue desde el panel                         |
| Videos de producto                 | Ninguno cargado                            | Que el dueño suba los suyos                                    |

## Deuda técnica registrada

Buscar `ponytail:` en el código para ver las simplificaciones con techo conocido:

- Sin `DATABASE_URL`, el catálogo (con lo que se guarde en el panel y sus fotos), las cotizaciones y el ingreso al panel (cuenta de demostración, sesiones y contadores de intentos) viven en memoria (solo desarrollo y pruebas; en producción la base es obligatoria).
- El cliente de PostgreSQL no encadena consultas (`max_pipeline: 0`) por un defecto con el pooler en modo transacción; por eso no se usa `sql.begin` (ADR-0018).
- El carrusel da la vuelta con las flechas, pero el dedo y la rueda se detienen en los extremos: un deslizamiento infinito exigiría duplicar tarjetas (enlaces repetidos para lectores de pantalla y buscadores).
- Filtro del catálogo y de la lista del panel en memoria (suficiente hasta unos miles de productos).
- `tienda.admin_save_products` guarda hasta 500 productos por llamada: un descuento a una categoría más grande fallaría. Si el catálogo crece, partir en lotes y aceptar que el descuento deje de ser todo o nada.
- Las fotos que se suben y no terminan en ningún producto quedan huérfanas en la base; la limpieza es manual ([ADR-0020](adr/0020-panel-de-administracion.md)).
- Al leer, un producto que no cumple el dominio se omite y solo se avisa en los registros. El panel valida antes de guardar; solo una edición a mano en Supabase lo produciría.
- El segmento del panel se repite en el `matcher` de `src/proxy.ts` y en la expresión de `next.config.ts`, que no admiten variables: si cambia `PANEL_SEGMENT`, cambian los tres.
- La lista de hosts permitidos para videos en archivo vive en cuatro lugares que deben cambiar juntos: `src/shared/config/video-hosts.ts`, la CSP `media-src` de `next.config.ts`, la CSP del panel en `src/proxy.ts` (`connect-src` y `media-src`, que ya toma `VIDEO_STORAGE_ORIGIN`) y la restricción `product_videos_source` de la base (hoy en `20261026135933_tienda_videos.sql`; un host nuevo exige una migración nueva). La CSP de la tienda y la base no pueden leer la constante de TypeScript ([ADR-0021](adr/0021-videos-categorias-y-condiciones.md), [ADR-0023](adr/0023-subida-de-videos-desde-el-panel.md)).
- Videos subidos como archivo: los que se quitan de un producto o se suben sin guardar quedan huérfanos en el bucket `videos` (limpieza manual); la subida es un solo `PUT` sin reanudación y con tope de 50 MB; no hay límite de firmas por sesión ([ADR-0023](adr/0023-subida-de-videos-desde-el-panel.md)).
- La raíz de Supabase que valida el certificado de la base (`src/shared/infrastructure/supabase-ca.ts`) vence el 2031-04-26; `database.test.ts` falla 90 días antes. Si Supabase la rota antes, la conexión falla cerrada y hay que reemplazar la constante ([ADR-0018](adr/0018-postgresql-en-supabase.md)).
- Un video de YouTube o Vimeo que su dueño quite deja el enlace roto; la tienda no lo detecta. Sin datos estructurados `VideoObject` (exigen miniatura y fecha de subida que no se piden a terceros).
- La primera visita a una ficha o categoría inexistente responde 200 con `noindex` (también a buscadores) y las siguientes 404, por el prerender parcial ([ADR-0006](adr/0006-renderizado-y-cache.md)). Revisar si Next.js ofrece una salida mejor al conectar la base de datos.
- En memoria, las fechas del catálogo de demostración se calculan al arrancar cada proceso; en una demostración de varios días, la ficha prerenderizada y el mensaje pueden diferir hasta que la caché se renueve (máximo una hora). El catálogo real de la base no tiene ofertas ni destacado de ejemplo: las fechas absolutas de la semilla anterior (2026-10-19) se fueron con ella.

## Variantes administradas desde el panel (2026-11-13)

Implementación de la [orden 0001](tareas/0001-variantes-de-producto.md) y [ADR-0024](adr/0024-variantes-de-producto-administradas-desde-el-panel.md): grupos con hasta tres dimensiones, editor y copia de variantes, selector por enlaces en la ficha y catálogo con una tarjeta por grupo tras filtrar. Los valores solo agotados se ocultan salvo la ficha actual. Inicio, pedidos y sitemap conservan productos individuales.

Pendiente de operación: revisión de la rama, aplicar la migración nueva después de verificar claves históricas sin condiciones repetidas y desplegar el código. La migración no se aplica a producción en este encargo. Resultados reales y limitaciones en «Entrega» de la orden.

## SEO técnico, local y de IA (2026-11-14)

Implementación de la [orden 0002](tareas/0002-seo-tecnico-local-y-de-ia.md) y [ADR-0025](adr/0025-seo-tecnico-local-y-de-ia.md): identidad local, datos estructurados por página y variantes, metadatos completos, imágenes sociales de servidor, canónicas limpias y filtros no indexables, sitemap con fechas e imágenes, robots explícito, archivos IA, FAQ y avisos IndexNow opcionales tras guardar. Sin cambios de compra, base de datos, CSP, sesión ni lógica de variantes.

Pendiente fuera del código: confirmar los datos comerciales y horario físico, verificar Search Console/Bing, reclamar y mantener el Perfil de Negocio, aportar coordenadas y fotos, activar IndexNow en el dominio definitivo y validar el despliegue con herramientas externas. Lista priorizada y limitaciones en [docs/seo](seo/README.md). Se conserva la deuda del 404 inicial porque las alternativas modifican superficies excluidas por la orden. No se promete indexación, posición ni recomendación por asistentes.
