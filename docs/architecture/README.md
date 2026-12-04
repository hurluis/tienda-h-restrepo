# Arquitectura

Guía para entender, mantener y ampliar la tienda. Las razones de cada decisión están en [`docs/adr`](../adr).

## Resumen en una frase

Un solo despliegue de Next.js organizado en **módulos de negocio** (catálogo, pedidos, cotizaciones, ingreso al panel y los que vengan). Cada módulo sigue **Clean Architecture**: las reglas de negocio no conocen React, Next.js, la base de datos ni WhatsApp. Esas piezas se conectan desde afuera, y una herramienta verifica en cada cambio que nadie rompa esa dirección.

## Capas

```mermaid
flowchart TB
  subgraph web["Web (Next.js)"]
    app["src/app<br/>rutas, layouts, metadatos"]
    server["src/server<br/>composición, caché, Server Actions"]
  end
  subgraph modulo["Cada módulo: src/modules/&lt;nombre&gt;"]
    presentation["presentation<br/>componentes React, URL"]
    infrastructure["infrastructure<br/>adaptadores: memoria, BD, WhatsApp"]
    application["application<br/>casos de uso, puertos, DTO"]
    domain["domain<br/>entidades y reglas puras"]
  end
  kernel["src/shared/kernel<br/>pesos, fechas de Colombia, Result"]

  app --> server
  app --> presentation
  server --> infrastructure
  server --> application
  presentation --> application
  presentation --> domain
  infrastructure --> application
  application --> domain
  domain --> kernel
  presentation --> kernel
```

Las flechas son importaciones permitidas y siempre apuntan hacia adentro. Las reglas exactas están en [`.dependency-cruiser.cjs`](../../.dependency-cruiser.cjs) y se verifican con `npm run arch` ([ADR-0004](../adr/0004-reglas-de-dependencia-automaticas.md)).

| Carpeta                        | Responsabilidad                                                                                                | No debe                                                   |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `src/shared/kernel`            | Tipos y funciones universales del negocio: `Cop`, `CalendarDate`, `Result`, formato es-CO                      | Importar paquetes npm, módulos o frameworks               |
| `src/modules/*/domain`         | Entidades, objetos de valor, reglas (precio vigente, piezas únicas, límite de intentos de ingreso)             | Conocer casos de uso, bases de datos, React o Next        |
| `src/modules/*/application`    | Casos de uso (un archivo por operación), puertos (interfaces que la infraestructura implementa), DTO de salida | Instanciar adaptadores o leer variables de entorno        |
| `src/modules/*/infrastructure` | Implementaciones de los puertos; adaptadores hacia otros módulos                                               | Conocer la web o la presentación                          |
| `src/modules/*/presentation`   | Componentes del módulo, traducción URL ↔ consulta, textos de error                                             | Crear adaptadores, leer el entorno, importar `src/server` |
| `src/modules/*/testing`        | Constructores de datos y dobles de prueba                                                                      | Usarse desde código de producción                         |
| `src/modules/*/index.ts`       | API pública del módulo: lo único que otros módulos pueden importar                                             | Exportar infraestructura                                  |
| `src/shared/ui`                | Kit de interfaz sin negocio: botones, insignias, iconos, logo, tokens                                          | Conocer módulos o el entorno                              |
| `src/shared/config`            | Datos fijos del negocio, rutas públicas (`routes`) y del panel (`panelRoutes`), hosts de video permitidos      | Leer el entorno                                           |
| `src/shared/infrastructure`    | Adaptadores comunes: reloj del sistema, variables de entorno validadas, cliente de PostgreSQL                  | Conocer módulos                                           |
| `src/server`                   | Raíz de composición (`container.ts`), lecturas en caché, Server Actions, `requireAdmin()` del panel            | Importar rutas de `src/app`                               |
| `src/app`                      | Rutas, layouts, metadatos, sitemap; compone presentación con lecturas de `src/server`                          | Importar dominio, casos de uso o adaptadores directamente |
| `src/proxy.ts`                 | Encabezados del panel: CSP con nonce, `noindex` y `no-store` (ADR-0020)                                        | Validar la sesión (lo hacen `requireAdmin()` y la base)   |

## Módulos

| Módulo     | Qué resuelve                                                                                                                                      | Puertos                                                                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `catalog`  | Productos, categorías, condición, ofertas y precio vigente; escrituras del panel (A1–A4, A6, A7, A9–A13), sus fotos, videos y grupos de variantes | `ProductRepository`, `CategoryRepository`, `ProductEditor`, `VariantGroupRepository`, `VariantGroupEditor`, `PhotoStore`, `PhotoReader`, `VideoUploadSigner` |
| `ordering` | Carrito en cookie y pedido por WhatsApp, sin registro ([ADR-0019](../adr/0019-pedidos-solo-por-whatsapp.md))                                      | `OrderableProducts`, `CustomerChat`                                                                                                                          |
| `quotes`   | Solicitudes de cotización con la prueba de aceptación de los Términos y la Política                                                               | `QuoteInbox`                                                                                                                                                 |
| `identity` | Ingreso al panel: cuentas del dueño y del desarrollador, sesión y límite de intentos                                                              | `AdminAuthenticator`                                                                                                                                         |

## Recorrido de una petición

### Rutas públicas

`/`, `/catalogo`, `/catalogo/<categoria>`, `/producto/<slug>`, `/carrito` (no indexable, lee la cookie del carrito), `/contacto`, `/terminos`, `/privacidad`, `/sitemap.xml`, `/robots.txt`. Los filtros van en la consulta. Detalle: [ADR-0015](../adr/0015-urls-publicas.md) y [ADR-0017](../adr/0017-carrito-en-cookie.md).

`/fotos/<uuid>` sirve las fotos que se suben desde el panel (`routes.photo(id)`), leídas de la base con el puerto `PhotoReader` y con `Cache-Control: public, max-age=31536000, immutable`: una foto nunca cambia, una nueva tiene otro id. Las fotos del catálogo inicial son archivos WebP en `public/images/productos/<slug>/NN.webp` y se sirven en `/images/productos/<slug>/NN.webp`.

Las categorías son las 8 de `STORE_CATEGORIES` ([ADR-0021](../adr/0021-videos-categorias-y-condiciones.md)). Hoy solo "Equipos de oficina" está sin productos. Una categoría sin productos sí tiene página (aviso con botón de WhatsApp), pero lleva `noindex` y no está en el sitemap; vuelve sola cuando recibe un producto, porque todo se lee de la caché que invalida el panel. `/catalogo?oferta=1` sin ofertas dice "Por ahora no hay ofertas vigentes", y el círculo "Ofertas" y la sección "Ofertas vigentes" del inicio solo aparecen si hay ofertas.

Los videos de un producto no tienen ruta propia: viajan dentro del producto y la galería de la ficha los muestra después de las fotos. La CSP de `next.config.ts` permite `frame-src` para `youtube-nocookie.com` y `player.vimeo.com`, y `media-src` para el almacenamiento público de Supabase de la tienda. El panel tiene su propia CSP (`src/proxy.ts`), que además deja subir el archivo y ver su vista previa desde ese mismo almacenamiento (`connect-src` y `media-src`, [ADR-0023](../adr/0023-subida-de-videos-desde-el-panel.md)).

La navegación es libre. Solo al enviar un pedido por WhatsApp, si falta la aceptación vigente, `useLegalConsentGate` (`src/shared/ui`) abre el aviso de Términos y Política de privacidad, fuera del formulario del pedido. El modal solo existe en el navegador mientras está abierto; el HTML del servidor trae la página completa. Cancelar o Escape lo cierran sin guardar ni enviar y devuelven el foco al botón. Aceptar ambas casillas guarda la misma cookie `aceptacion_legal`, con la versión (fecha de vigencia de `STORE.legal`) de cada documento, y reanuda el envío con el mismo botón y cantidad. Su nombre, valor, duración y atributos no cambian. Las dos acciones de pedido exigen también esa aceptación mediante `src/server/legal-consent.ts`, que lee el valor ya decodificado de `cookies()`. GA4 (`src/app/(store)/_components/analytics.tsx`) no depende de esta aceptación: carga en toda la tienda, no en el panel, y la Política de privacidad lo explica en "Cookies".

### Rutas del panel

El panel vive en una ruta oculta: no se enlaza desde la tienda, no está en el sitemap ni en robots.txt y responde con `noindex` ([ADR-0020](../adr/0020-panel-de-administracion.md)). Sus enlaces salen de `panelRoutes` (`src/shared/config/panel-routes.ts`), nunca escritos a mano.

| Ruta                                 | Para qué                                                       |
| ------------------------------------ | -------------------------------------------------------------- |
| `/trastienda-k7m2q9`                 | Lista de productos con búsqueda, filtros y edición rápida (A7) |
| `/trastienda-k7m2q9/ingreso`         | Ingreso del dueño o del desarrollador                          |
| `/trastienda-k7m2q9/productos/nuevo` | Crear un producto (A2)                                         |
| `/trastienda-k7m2q9/productos/<id>`  | Editar un producto por secciones (A1, A3, A4, A6, A9–A12)      |
| `/trastienda-k7m2q9/variantes`       | Crear y editar grupos, dimensiones y orden                     |
| `/trastienda-k7m2q9/descuentos`      | Descuento a varios productos o a toda una categoría (A13)      |

- `src/proxy.ts` pone en esas rutas una CSP con nonce y `strict-dynamic`, `X-Robots-Tag: noindex, nofollow` y `Cache-Control: private, no-store`; la CSP estática de `next.config.ts` deja de aplicarse ahí. Si cambia el segmento (`PANEL_SEGMENT`), también cambian el `matcher` de `src/proxy.ts` y la expresión de `next.config.ts`, que no admiten variables.
- La sesión viaja en la cookie `__Secure-jhr-panel` (`HttpOnly`, `Secure`, `SameSite=Strict`, `Path` del panel, 12 horas): el navegador no la envía a la tienda pública.
- Cada página y cada Server Action del panel llama `requireAdmin()` antes de hacer nada. Las lecturas del panel no pasan por la caché de Next.js y la sesión nunca se lee dentro de `"use cache"`.

### Ver una ficha de producto

1. `src/app/(store)/producto/[slug]/page.tsx` recibe la URL y llama `getProductDetail(slug)` sin `<Suspense>` alrededor: las fichas públicas se prerenderizan completas y la foto (LCP) va en el HTML inicial ([ADR-0022](../adr/0022-rendimiento-de-carga.md)). Las tarjetas que enlazan a la ficha muestran `LinkPending` (`shared/ui`) mientras la página llega.
2. `src/server/catalog-queries.ts` busca en la caché de Next.js (`"use cache"`). Si no está, pide al contenedor el caso de uso.
3. `src/server/container.ts` ya conectó `makeGetProductDetail` con el repositorio de PostgreSQL (o el de memoria si no hay `DATABASE_URL`) y el reloj del sistema.
4. El caso de uso (`modules/catalog/application/use-cases/get-product-detail.ts`) lee el producto por el puerto `ProductRepository`, aplica las reglas del dominio (visibilidad, precio vigente con `quotePrice`, selector de variantes) y devuelve un `ProductDetailDto` plano.
5. La página entrega el DTO al componente `ProductDetail` de `modules/catalog/presentation`, que lo pinta. El DTO trae las fotos y los videos (hasta 6, en orden).
6. La galería muestra primero las fotos (la primera es el LCP) y después los videos como fachada: un recuadro con el título y el botón de reproducir, sin ninguna petición a YouTube, Vimeo ni al almacenamiento hasta el clic. Al pulsar, el reproductor 16:9 aparece dentro del escenario cuadrado (CLS 0) y se detiene al cambiar de elemento. El video también se detiene cuando el recuadro sale de la pantalla y cuando la persona navega a otra página: Next conserva la ficha oculta con `<Activity>`, así que la limpieza del reproductor lo calla y la galería vuelve a la fachada. Pulsar una foto abre `ProductPhotoViewer`, un `<dialog>` modal en forma de panel grande que no ocupa toda la pantalla, con el nombre del producto, miniaturas, botones de lupa y, si hay videos, las pestañas "Imágenes" y "Videos". Abrirlo detiene el video de la ficha, y el del panel se detiene al pasar a otro video, al cambiar de pestaña o al cerrar. Ficha y panel comparten `VideoFacade` y `VideoPlayer` (`product-video.tsx`). Dentro, pulsar la foto activa la lupa (sigue al puntero en escritorio y se arrastra con el dedo en celular); Escape aleja y luego cierra, y al cerrar la ficha muestra la foto que quedó a la vista. Las flechas de la galería y del panel dan la vuelta. Las migas de pan llevan el botón "‹ Volver" (`BackButton`) que retrocede en el historial o, con un enlace directo, sube a la miga anterior. El bloque de texto de la ficha se llama "Sobre este artículo" ([ADR-0021](../adr/0021-videos-categorias-y-condiciones.md)). Debajo de los botones de compra, y también en el resumen del carrito, va el aviso informativo "Recibimos todas las tarjetas, débito y crédito." (`PaymentNotice` con `STORE.paymentNotice`): la página no cobra, así que no lleva botones ni enlaces ([ADR-0016](../adr/0016-correcciones-del-cliente.md), historial 2026-11-05).

### Pedir por WhatsApp

1. El panel de compra de la ficha (`PurchasePanel`) o el botón del destacado (`WhatsAppOrderForm`), ambos Client Components, envían `productId` y `quantity` a la Server Action que les pasó la página. El precio nunca sale del navegador.
2. `src/server/actions/order-actions.ts` exige la aceptación legal vigente, valida la entrada con zod y llama `placeWhatsAppOrder`. El carrito hace lo mismo con todas sus líneas desde `sendCartOrderAction` (`cart-actions.ts`).
3. El caso de uso pide al catálogo el precio vigente de hoy a través del puerto `OrderableProducts`. El adaptador `catalog-orderable-products.ts` traduce el contrato del catálogo al modelo de pedidos.
4. El dominio arma las líneas, valida cantidades, calcula el total y compone el mensaje ("Hola, vengo de la página web de Jorge H. Restrepo y quiero hacer este pedido:").
5. El puerto `CustomerChat` arma el enlace de WhatsApp y la acción redirige. El pedido no se guarda en ninguna parte ([ADR-0019](../adr/0019-pedidos-solo-por-whatsapp.md)): el mensaje que envía el cliente es su único registro.

Detalle del flujo y del mensaje: [whatsapp.md](whatsapp.md).

### Guardar desde el panel

1. Un formulario del panel (componentes de `modules/catalog/presentation/admin`, como `AdminProductList` o `AdminProductEditor`) envía su `FormData` a la Server Action que le pasó la página.
2. La acción, en `src/server`, empieza con `requireAdmin()`: lee la cookie `__Secure-jhr-panel` y valida la sesión con `findCurrentAdmin` (módulo `identity`; con base de datos, la función `tienda.admin_current`, que además la renueva). Si no sirve, redirige al ingreso.
3. La acción lee el formulario con los `read*` de la presentación (`readProductChange`, `readNewProduct`, `readBulkRequest`, `readPhotoUpload`) y llama el caso de uso (`changeAdminProduct`, `createAdminProduct`, `applyBulkDiscount`, `uploadProductPhoto`…). `src/server/container.ts` lo arma con adaptadores ligados al token de esa sesión.
4. El caso de uso aplica el dominio (`createProduct`, `validatePromotion`, `createPromotion`) y guarda por el puerto `ProductEditor` (o `PhotoStore`). Un error de negocio vuelve como `Result` con `code`, y la presentación lo traduce (`adminProductErrorMessage`).
5. El adaptador de PostgreSQL (`createPostgresProductEditor(sql, token)`) llama `tienda.admin_save_products(token, productos)`, una función `security definer` que **vuelve a validar la sesión dentro de la base** y guarda los productos con sus fotos y sus videos (`tienda.product_videos`), todos o ninguno, en una sola sentencia. Sin sesión vigente responde con SQLSTATE `42501`, que llega como `catalog_write.unauthorized`. Las fotos nuevas van por `tienda.admin_save_photo` (`createPostgresPhotoStore(sql, token, photoSrc)`). Sin base de datos, el almacén en memoria (`createInMemoryCatalogStore`) cumple los mismos contratos.
6. Si se guardó, la acción llama `updateTag(CATALOG_CACHE_TAG)` ([ADR-0006](../adr/0006-renderizado-y-cache.md)) para que la siguiente visita a la tienda ya vea el cambio, y devuelve el estado del formulario.

### Grupos de variantes

El administrador decide los grupos desde `panelRoutes.variants` y la sección «Variantes» del editor. `VariantGroup` define de una a tres dimensiones; `Product.variant` guarda grupo, valores y posición. Los casos de uso y los puertos de grupos pertenecen a `catalog`; sus adaptadores guardan grupos y membresías atómicamente. Borrar un grupo separa sus productos, sin eliminarlos.

La ficha usa un selector puro y enlaces a otras fichas. Los valores que solo llevan a productos agotados se ocultan salvo el actual; los ocultos nunca participan. El catálogo filtra primero y luego elige la menor posición de cada grupo; sus conteos cuentan grupos. Inicio y sitemap conservan productos individuales. Detalles: [ADR-0024](../adr/0024-variantes-de-producto-administradas-desde-el-panel.md).

## Base de datos

PostgreSQL en Supabase, esquema `tienda`, con el rol `tienda_app` de mínimo privilegio ([ADR-0018](../adr/0018-postgresql-en-supabase.md)).

- Migraciones: `supabase/migrations/<versión>_<nombre>.sql`, con la misma versión que registra Supabase. Cada tabla nueva: RLS activa, `revoke` a `anon` y `authenticated`, y a `tienda_app` solo lo que necesita, con su política.
- `tienda_app` lee el catálogo, las fotos y los videos (`product_images`, `product_videos`) e inserta cotizaciones. No tiene permisos sobre las tablas del panel (`admin_users`, `admin_sessions`, `admin_sign_in_throttle`, `secrets`): todo lo del panel pasa por las funciones `tienda.admin_*` (`security definer`), que reciben el token de la sesión y lo validan dentro de la base ([ADR-0020](../adr/0020-panel-de-administracion.md)). Los pedidos no tienen tablas ([ADR-0019](../adr/0019-pedidos-solo-por-whatsapp.md)).
- Las cuentas del panel viven en `tienda.admin_users`, con la contraseña en bcrypt; se crean fuera de las migraciones, con el hash calculado en el equipo del desarrollador.
- Catálogo inicial: `supabase/seed.sql` (idempotente): las 8 categorías y los 33 productos reales, con sus fotos de `public/images/productos`. Se corre después de las migraciones; volver a correrlo devuelve esos productos a sus datos iniciales ([catálogo inicial](../product/catalogo-inicial.md)).
- Videos: tabla `tienda.product_videos` (hasta 6 por producto) con RLS, `select` para `tienda_app` y una restricción `check` que repite la validación del dominio; solo se escribe con `tienda.admin_save_products`. Los archivos de video no están en la base: son enlaces de YouTube o Vimeo, o a archivos del bucket público `videos` de Supabase. El panel los sube directo desde el navegador con una URL firmada que crea el servidor con la clave de servicio, opcional (`SUPABASE_SERVICE_ROLE_KEY`, puerto `VideoUploadSigner`); sin ella, el panel sigue aceptando enlaces ([ADR-0021](../adr/0021-videos-categorias-y-condiciones.md), [ADR-0023](../adr/0023-subida-de-videos-desde-el-panel.md)). Migración del bucket: `20261105120000_tienda_bucket_videos.sql`.
- Sin `DATABASE_URL`, el catálogo en memoria es el de demostración (`buildDemoCatalog`, `catalog/infrastructure/demo`): ficticio, con las mismas 8 categorías y productos solo en 4.
- Cliente: `src/shared/infrastructure/database.ts`; solo `src/server/container.ts` lo crea. Las escrituras atómicas van en una sola sentencia (no `sql.begin`).
- Adaptadores: `modules/<m>/infrastructure/postgres-*.ts`, probados con los mismos contratos que la memoria (`npm run test:integration`).

## ¿Dónde va esto?

| Necesito…                                                             | Va en                                                                                              |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Una regla de negocio nueva ("un usado no puede tener financiamiento") | `modules/<m>/domain`, con su prueba                                                                |
| Una operación nueva ("marcar agotado")                                | Un caso de uso en `modules/<m>/application/use-cases/` + conexión en `src/server/container.ts`     |
| Leer o guardar en un sistema externo                                  | Un puerto en `application/ports` + un adaptador en `infrastructure`                                |
| Una tabla o columna nueva                                             | Una migración en `supabase/migrations` + el adaptador `postgres-*.ts` + su contrato                |
| Una pantalla nueva                                                    | Una ruta en `src/app` que compone componentes de `modules/<m>/presentation`                        |
| Una pantalla o acción del panel                                       | Una ruta en `src/app` bajo `PANEL_SEGMENT`; su acción en `src/server` empieza con `requireAdmin()` |
| Que la tienda vea lo que se guardó en el panel                        | `updateTag(CATALOG_CACHE_TAG)` en la Server Action, después de guardar                             |
| Una escritura nueva del panel en la base                              | Una función `security definer` que valide el token + un adaptador ligado al token                  |
| Un host nuevo para videos                                             | Los cuatro: `video-hosts.ts`, CSP de `next.config.ts`, CSP de `src/proxy.ts` y una migración       |
| Un componente sin lógica de negocio (botón, insignia)                 | `src/shared/ui`                                                                                    |
| Usar datos de otro módulo                                             | Exportarlo en el `index.ts` del otro módulo y consumirlo desde un adaptador en `infrastructure`    |
| Cachear una lectura                                                   | Una función con `"use cache"` en `src/server`, nunca en el caso de uso ni con la sesión            |
| Un texto que ve el cliente o el administrador                         | El componente o `presentation/*-message.ts`, en español                                            |

## Anatomía de un módulo

```
src/modules/catalog/
├── domain/            # producto, promoción, precio vigente, condición, foto y video del producto
│   └── index.ts
├── application/
│   ├── ports/         # ProductRepository, CategoryRepository, ProductEditor, PhotoStore, PhotoReader
│   ├── use-cases/     # listCatalog, getProductDetail…; del panel: createAdminProduct, applyBulkDiscount…
│   ├── dto.ts         # lo que sale del módulo, siempre serializable
│   └── index.ts
├── infrastructure/    # adaptadores en memoria y de PostgreSQL, catálogo de demostración (demo/)
├── presentation/      # ProductCard, PriceTag, ProductDetail, filtros; admin/ para el panel
├── testing/           # constructores de datos, dobles y contratos
└── index.ts           # API pública del módulo
```

## Cómo agregar un módulo

Ejemplo: así se hizo `identity`, el ingreso al panel (las escrituras del panel, en cambio, son casos de uso nuevos de `catalog`).

1. Crear `src/modules/<nombre>/{domain,application/ports,application/use-cases,infrastructure,presentation,testing}`.
2. Empezar por el dominio con pruebas (`*.test.ts` junto al archivo).
3. Definir los puertos que necesitan los casos de uso y escribir sus dobles en `testing/`.
4. Escribir los casos de uso como `make<Operación>(deps)` y probarlos con los dobles.
5. Implementar los adaptadores en `infrastructure` y hacerlos pasar la prueba de contrato del puerto.
6. Exponer en `index.ts` solo lo que otros necesitan.
7. Conectar en `src/server/container.ts` y crear las rutas en `src/app`.
8. Correr `npm run verify` y `npm run test:e2e`. Si hubo una decisión nueva, escribir su ADR.

No hace falta tocar `.dependency-cruiser.cjs`: las reglas usan patrones por carpeta.

## Convenciones

- Casos de uso: `makeX(deps)` devuelve la función `x(input)`. Dependencias explícitas, sin contenedores mágicos.
- Errores de negocio: `Result` con `code` estable (`order_line.invalid_quantity`); el texto para personas vive en presentación ([ADR-0005](../adr/0005-dominio-funcional.md)).
- Fechas del negocio: `CalendarDate` en hora de Colombia; "hoy" llega como parámetro o desde el puerto `Clock`.
- Dinero: `Cop`, entero en pesos, IVA incluido.
- Exportaciones con nombre; `export default` solo donde Next.js lo exige.
- El `index.ts` de `presentation` reúne lo que comparten varias páginas. Un componente que arrastra código de cliente que solo necesita una ruta (la ficha con su galería, los filtros del catálogo) se importa por su archivo: Next.js manda al navegador todo componente de cliente al que una página llega por el índice, aunque no lo use ([ADR-0022](../adr/0022-rendimiento-de-carga.md)).
- Comentarios que explican el porqué, en español. Las simplificaciones con techo conocido se marcan con `ponytail:` y explican cuándo cambiarlas.
- Vocabulario: [glossary.md](glossary.md).
- Pruebas: [testing.md](testing.md).

## SEO técnico, local y de IA

[ADR-0025](../adr/0025-seo-tecnico-local-y-de-ia.md): `shared/seo` contiene las plantillas generales y el serializador JSON-LD seguro; los constructores de producto, grupo y colección pertenecen a `catalog/presentation`. Las rutas componen esos componentes sin acceder a adaptadores. `STORE` mantiene la identidad local común.

El caso de uso `getCatalogSeoSnapshot` devuelve todos los productos públicos sin agrupar, fecha de Colombia y categorías. Su lectura en `server/catalog-queries.ts` comparte vida de caché y etiqueta del catálogo; `server/seo-feeds.ts` genera sitemap, robots y Markdown. Las nuevas rutas son `/preguntas-frecuentes`, `/llms.txt`, `/llms-full.txt` e `/indexnow-key.txt`. Las imágenes sociales se generan en el servidor con `next/og` y el logo original.

Tras `updateTag`, las acciones del panel programan `scheduleIndexNow` con `after`, sin red en el camino crítico; clave vacía desactiva todo aviso. La integración no cambia el resultado del guardado. No hay dependencias ni esquema nuevos. La limitación 200 inicial/404 posterior de URL inexistente sigue documentada en ADR-0025; no se alteran carrito, proxy ni prerenderizado global para resolverla. Operación y datos faltantes en la [guía SEO](../seo/README.md).
