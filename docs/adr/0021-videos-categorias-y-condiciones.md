# ADR-0021: Videos de producto, categorías reales y rótulos de condición

## Estado

Aceptada. Reemplaza en parte, sin cambiar su texto, tres decisiones anteriores: el catálogo de ejemplo de 30 productos y 5 categorías ([ADR-0008](0008-persistencia-detras-de-puertos.md) y el punto 16 del [ADR-0018](0018-postgresql-en-supabase.md)), los rótulos "Como nuevo" y "Segunda mano" de la interfaz ([ADR-0016](0016-correcciones-del-cliente.md) y los requisitos C12, C13 y A6) y el sitemap con "cada categoría" y la categoría de ejemplo del [ADR-0015](0015-urls-publicas.md). Amplía la CSP del [ADR-0013](0013-proteccion-de-la-superficie-publica.md) y la función de escritura del panel del [ADR-0020](0020-panel-de-administracion.md). Reemplazado en parte por el [ADR-0023](0023-subida-de-videos-desde-el-panel.md): el panel sube videos como archivo a Supabase Storage con una clave de servicio opcional (puntos marcados abajo). Reemplazado en parte por el [ADR-0016](0016-correcciones-del-cliente.md) (historial 2026-11-05): la línea de garantía de la ficha ya no existe.

**Nota, 2026-10-31.** El catálogo pasó de 10 a 33 productos (la semilla ganó un bloque "Productos nuevos" de 23, autocontenido). Hoy tienen productos 7 de las 8 categorías: Impresoras y producción (7), Guillotinas (1), Tóneres y suministros (3), Laminadoras (6), Argolladoras y perforadoras (2), Identificación (4) y Papelería (10). Solo "Equipos de oficina" sigue vacía. La decisión de arriba no cambia: la columna "Productos hoy" de la tabla de categorías describe el catálogo del 2026-10-26. Detalle en [`docs/product/catalogo-inicial.md`](../product/catalogo-inicial.md).

La agrupación y el selector de versiones se rigen por el [ADR-0024](0024-variantes-de-producto-administradas-desde-el-panel.md), que reemplaza cualquier referencia anterior a alternativas por condición. Las demás decisiones siguen vigentes.

## Fecha

2026-10-26

## Contexto

- La tienda va a salir con el inventario real del dueño: 10 productos hoy. El catálogo de ensayo (30 productos con renders 3D y 5 categorías, cargados en la base real con la semilla del ADR-0018) ya no sirve: el público vería equipos y precios que no existen.
- El cliente decidió dos cosas: las categorías con las que quiere vender (son 8, pero solo 4 tienen productos hoy) y los nombres de las condiciones de los equipos usados.
- Se quiere poder mostrar videos de los equipos (la máquina funcionando, la unidad usada que se vende); los requisitos del cliente no lo piden.
- Restricciones que pesan sobre los videos:
  - La tienda no tiene llaves nuevas ni la llave de servicio de Supabase (ADR-0018 y ADR-0020), y no debe tenerlas. (Reemplazado por el [ADR-0023](0023-subida-de-videos-desde-el-panel.md): desde el 2026-11-05 la tienda puede tener una clave de servicio opcional, solo en el servidor y solo para firmar subidas de video.)
  - Cargar un video de YouTube o Vimeo antes de que la persona lo pida manda su IP y su navegador a un tercero (Ley 1581 de 2012) y encarece cada visita a la ficha en celulares con mala señal.
  - Las fotos ya viven en PostgreSQL con un tope de 1,5 MB cada una (ADR-0020); un video pesa decenas o cientos de veces más.
  - La primera foto de la ficha es el elemento más grande de la página (LCP) y la galería no puede mover el resto de la página (CLS 0).

## Decisión

### 1. Categorías (decisión del cliente)

Las 5 categorías de ensayo se reemplazan por 8, en este orden (es el de menús, pie, filtros y círculos del inicio):

| #   | Categoría                   | Slug                          | Productos hoy |
| --- | --------------------------- | ----------------------------- | ------------- |
| 1   | Impresoras y producción     | `impresoras-y-produccion`     | 7             |
| 2   | Guillotinas                 | `guillotinas`                 | 1             |
| 3   | Tóneres y suministros       | `toneres-y-suministros`       | 0             |
| 4   | Laminadoras                 | `laminadoras`                 | 1             |
| 5   | Argolladoras y perforadoras | `argolladoras-y-perforadoras` | 0             |
| 6   | Equipos de oficina          | `equipos-de-oficina`          | 0             |
| 7   | Identificación              | `identificacion`              | 0             |
| 8   | Papelería                   | `papeleria`                   | 1             |

"Impresoras y producción" era "Fotocopiadoras" en la lista del cliente y "Tóneres" lleva tilde, como "tóner". El id de cada categoría es su slug y la lista vive en `STORE_CATEGORIES` (`src/modules/catalog/infrastructure/demo/store-categories.ts`), igual a la que carga `supabase/seed.sql`.

**Categorías vacías.** El cliente quiere que se vea todo lo que vende aunque aún no haya inventario cargado, y que quien busque un tóner pueda pedirlo por WhatsApp:

- Se muestran en el menú, el pie, los filtros (con conteo 0) y los círculos del inicio.
- Su página dice "Pronto tendremos productos en esta categoría. Escríbenos por WhatsApp y te ayudamos a conseguirlo." y trae un botón de WhatsApp.
- Mientras están vacías llevan `noindex` y no van en el sitemap: una página sin productos no debe competir en Google con las que sí los tienen. Cambia sola en cuanto la categoría recibe un producto, porque todo se lee de la caché que invalida el panel con `updateTag` (ADR-0006); no hay nada que reactivar a mano.

**Círculo de cada categoría en el inicio.** Muestra la foto principal de su producto visible más reciente, o la imagen propia de la categoría si tiene una (`image_src`). Si la categoría está vacía, muestra un ícono lineal dibujado: nunca una foto inventada o prestada de otra categoría.

**Ofertas.** El círculo "Ofertas" y la sección "Ofertas vigentes" del inicio solo aparecen si hay ofertas vigentes. `/catalogo?oferta=1` sin ofertas muestra "Por ahora no hay ofertas vigentes".

### 2. Condiciones: mismos códigos, rótulos nuevos (decisión del cliente)

Se conservan los códigos internos `new`, `like_new` y `used`. Están en las URL (`?condicion=`), en la columna `condition` de la base y en las pruebas; renombrarlos obligaba a migrar datos y a cambiar URL sin ninguna ganancia para el cliente. Cambian solo los rótulos y sus descripciones:

| Código     | Rótulo               | Descripción que ve el cliente                                                  |
| ---------- | -------------------- | ------------------------------------------------------------------------------ |
| `new`      | Nuevo                | Producto sin uso.                                                              |
| `like_new` | Reacondicionada      | Equipo usado que nuestro taller revisó y restauró antes de ponerlo a la venta. |
| `used`     | Importada de segunda | Equipo usado traído de otro país. Puede tener señales de uso.                  |

- Reacondicionada e Importada de segunda siguen siendo piezas únicas (C15): una unidad, y al venderse pasa a Agotado.
- Los rótulos y descripciones salen de `CONDITION_LABELS` y `CONDITION_DESCRIPTIONS` (`catalog/domain/product-condition.ts`); el panel, los filtros, la ficha, el carrito y el mensaje de WhatsApp los toman de ahí.
- La guía "Compra por condición" del inicio usa el ícono y el color de cada condición en lugar de fotos de ejemplo: una foto de un equipo concreto sugeriría que es la unidad que se vende.
- En la ficha, el bloque que se llamaba "Sobre este equipo" pasa a "Sobre este artículo" (la tienda ya vende guillotinas, laminadoras y papel). La línea de garantía dice "Antes de comprar te confirmamos por WhatsApp el estado y la garantía." y ya no afirma "Garantía de fábrica" ni "Revisado en nuestro taller": la tienda no puede prometer en general lo que solo sabe de cada unidad. (Reemplazado el 2026-11-05 por pedido del cliente: la línea se quitó y en su lugar va el aviso "Recibimos todas las tarjetas, débito y crédito.", [ADR-0016](0016-correcciones-del-cliente.md). El estado y la garantía se siguen confirmando por WhatsApp con cada comprador.)
- **Pendiente de confirmar:** el dueño debe confirmar las definiciones y un abogado debe revisar los textos. La Ley 1480 de 2011 exige informar claramente cuando un bien es usado o reparado.

### 3. Videos de producto

**Orígenes permitidos (dos):**

1. Enlaces de YouTube o de Vimeo. Se reproducen con `youtube-nocookie.com` (YouTube) y con el parámetro `dnt=1` (Vimeo).
2. Un enlace https directo a un archivo `.mp4` o `.webm` en el almacenamiento público de Supabase del mismo proyecto: `https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/...`. El dueño sube el archivo desde el panel de Supabase a un bucket público y pega el enlace en el editor de la tienda. La tienda no escribe en el almacenamiento, así que no tiene llaves nuevas ni la llave de servicio. (Reemplazado por el [ADR-0023](0023-subida-de-videos-desde-el-panel.md): el panel sube el archivo al bucket público `videos` con una URL firmada; pegar el enlace sigue funcionando.)

Los videos no se guardan en PostgreSQL ni en el disco de Vercel. En la base solo se guarda qué video es.

**Modelo.** Hasta 6 videos por producto en `tienda.product_videos` (`product_id`, `position` de 0 a 5, `kind` = `youtube` | `vimeo` | `file`, `source`, `title` de 1 a 120 caracteres; si el dueño no escribe uno, se usa el nombre del producto). `source` es lo mínimo para reconstruir el video: el id de YouTube (11 caracteres), el id de Vimeo (6 a 12 dígitos) o la URL https del archivo. La tabla tiene RLS, `select` solo para `tienda_app` y una restricción `check` que repite la validación del dominio. Los videos se escriben únicamente con `tienda.admin_save_products` (`security definer`, valida la sesión del panel dentro de la base, ADR-0020), que reemplaza los de cada producto por completo, como las fotos. Migración: `20261026135933_tienda_videos.sql`.

**Validación en tres capas**, porque la lista de lo permitido es una frontera de seguridad:

| Capa                           | Qué verifica                                                                                                                                                                                                     |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| zod, en la Server Action       | La forma de lo que llega (tipos y largos).                                                                                                                                                                       |
| `parseVideoUrl`, en el dominio | Que sea una URL https sin usuario ni clave, de un host reconocido, con extensión `.mp4` o `.webm` si es un archivo, bajo el prefijo permitido y sin evasiones (`..`, `%2f`, `%2e`, `%5c`, consulta o fragmento). |
| La base de datos               | La restricción `product_videos_source`, que repite lo anterior: ni una edición a mano en Supabase puede guardar otro origen.                                                                                     |

**La lista de hosts permitidos vive en tres lugares que deben cambiar juntos:**

1. `src/shared/config/video-hosts.ts` (`VIDEO_FILE_URL_PREFIXES`).
2. La CSP `media-src` de `next.config.ts`.
3. La restricción `product_videos_source` de la migración `20261026135933_tienda_videos.sql` (una migración nueva, nunca editar la aplicada).

**CSP.** `frame-src https://www.youtube-nocookie.com https://player.vimeo.com` y `media-src 'self' https://sehqyucqizmfbfkphgpy.supabase.co`. Es la ampliación que el ADR-0013 anunciaba para todo servicio externo nuevo.

**Galería de la ficha.**

- Primero las fotos (la primera sigue siendo el LCP de la ficha), después los videos.
- Cada video es una fachada: un recuadro con el título y el botón de reproducir. No hay ninguna petición a terceros hasta el clic (Ley 1581 y rendimiento).
- Al pulsar, aparece el reproductor en 16:9 dentro del escenario cuadrado de la galería, sin mover el resto de la página (CLS 0).
- Se detiene al cambiar de elemento, cuando el recuadro sale de la pantalla y cuando la persona se va a otra página, y nunca se reproduce sin que la persona pulse. Next conserva las páginas visitadas ocultas con `<Activity>` y `display: none` no calla un video: la limpieza del reproductor lo pausa (archivo) o deja el `iframe` en blanco, y la galería vuelve a la fachada. En el panel ampliado de fotos (pestaña "Videos") rige lo mismo: suena un solo video a la vez, que se detiene al pasar a otro, al cambiar de pestaña o al cerrar el panel.

**SEO.** Sin datos estructurados `VideoObject`: Google exige miniatura y fecha de subida, y la tienda no los pide a terceros (ver alternativas). La primera foto sigue siendo la de `og:image` y la del JSON-LD del producto.

### 4. Catálogo real y catálogo de demostración

- La migración `20261026135944_tienda_catalogo_de_ensayo_fuera.sql` borra los 30 productos de ensayo (90 imágenes, por cascada) y sus 5 categorías. Borra por id explícito: un producto que el dueño haya creado desde el panel no se toca; las categorías solo se borran si quedaron sin productos; y también cae una foto subida desde el panel que ninguna imagen usa.
- `supabase/seed.sql` carga, de forma idempotente, las 8 categorías y los 10 productos reales, con fotos WebP en `public/images/productos/<slug>/`. Todos entran disponibles, sin oferta, sin destacado y sin financiamiento, con precios **provisionales** que el dueño corrige desde el panel ([`docs/product/catalogo-inicial.md`](../product/catalogo-inicial.md)). La interfaz no dice "provisional" en ninguna parte.
- Sin `DATABASE_URL` (desarrollo) y en las pruebas de extremo a extremo, el catálogo en memoria es un catálogo de demostración pequeño y ficticio en `src/modules/catalog/infrastructure/demo/` (`buildDemoCatalog`), con las mismas 8 categorías (`STORE_CATEGORIES`) y productos solo en 4 de ellas, como la tienda real. Tiene los casos que el inventario real aún no tiene (oferta, destacado, agotado, oculto, videos) para que las pruebas los ejerzan. Reemplaza la semilla en TypeScript del ADR-0018.
- Las pruebas de integración corren con `fileParallelism: false`: dos archivos compartían tablas de sesión y se pisaban cuando corrían a la vez.

## Alternativas consideradas

**Categorías**

- **Ocultar las categorías vacías hasta que tengan productos**: la tienda parecería más pequeña de lo que es y obligaría a quien busca un tóner a adivinar que se puede pedir por WhatsApp. El cliente decidió mostrarlas. Rechazada.
- **Una foto de relleno en el círculo de una categoría vacía**: la persona creería que hay productos y la foto no sería de la tienda. Rechazada a favor del ícono.
- **Indexar las categorías vacías**: páginas sin contenido propio compiten con las que sí tienen productos. Rechazada mientras estén vacías.

**Condiciones**

- **Renombrar los códigos para que coincidan con los rótulos**: obligaba a migrar los datos, a cambiar las URL con `?condicion=` y las pruebas, sin ganancia para el cliente. Rechazada.
- **Fotos de ejemplo en "Compra por condición"**: sugieren que ese equipo es el que se vende y los requisitos piden fotos reales de cada unidad usada (C14). Rechazada a favor del ícono y el color.

**Videos**

- **Guardarlos en PostgreSQL (`bytea`)**: las fotos ya topan en 1,5 MB y la base crece rápido. Rechazada.
- **Subirlos al disco de Vercel**: el disco de una función no es persistente y los archivos del despliegue son de solo lectura. Rechazada.
- **Vercel Blob o Supabase Storage con escritura desde la tienda**: exigen una llave secreta nueva (la llave de servicio de Supabase en el servidor, que se salta RLS) y una CSP más amplia. Rechazada: contradice el mínimo privilegio del ADR-0018 y el ADR-0020. (Revisada el 2026-11-05: Supabase Storage con escritura desde el panel se adoptó en el [ADR-0023](0023-subida-de-videos-desde-el-panel.md), que explica por qué y cómo acota la clave. Vercel Blob sigue rechazada.)
- **Cargar la miniatura desde `i.ytimg.com`**: es una petición a Google antes del clic. Rechazada; la fachada no usa imagen de terceros.
- **`VideoObject` en los datos estructurados**: Google pide miniatura y fecha de subida, y no se piden a YouTube ni a Vimeo para no tocar a terceros. Rechazada por ahora; si se quiere, se piden como campos del panel.
- **Lista de hosts en un solo lugar**: no es posible hoy; la CSP de `next.config.ts` y la restricción de la base no pueden leer una constante de TypeScript. Se aceptó la repetición y se documenta (ver consecuencias).

**Catálogo**

- **Dejar el catálogo de ensayo junto al real**: el público vería equipos ficticios con precios. Rechazada.
- **Que las pruebas usen el catálogo real**: sus precios son provisionales y no tiene ofertas ni agotados. Rechazada a favor del catálogo de demostración.

## Consecuencias

- El documento de requisitos del cliente (`docs/product/requisitos-funcionales.md`) no se edita y sigue diciendo "Como nuevo" y "Segunda mano". C12, C13 y A6 se cumplen con los rótulos de este ADR por decisión del cliente; el glosario traduce ambos mundos.
- La URL `?condicion=used` muestra el filtro "Importada de segunda" y `?condicion=like_new`, "Reacondicionada". Los códigos no cambian nunca por un cambio de rótulo.
- Los textos de condición y garantía no son una promesa legal hasta que el dueño confirme las definiciones y un abogado los revise.
- El enlace de un video de YouTube o Vimeo puede quedar roto si su dueño lo quita. La tienda no lo detecta: el dueño lo cambia desde la sección "Videos" del editor. YouTube no listado es la vía principal que se recomienda.
- El plan gratuito de Supabase Storage tiene topes de almacenamiento, de tamaño por archivo y de transferencia. Antes de subir videos pesados hay que revisar los vigentes en la página de precios de Supabase; un video grande que se reproduzca mucho puede agotar la transferencia.
- Un host de video nuevo exige cambiar los tres lugares a la vez; la deuda está en el [roadmap](../roadmap.md). Si el proyecto de Supabase cambia de referencia, también cambian los tres.
- Volver a correr `supabase/seed.sql` restablece esas 8 categorías y esos 10 productos (precio, estado, ofertas, fotos y videos) a los datos iniciales: pierde lo que el dueño haya cambiado de ellos. Se corre una vez, sobre el catálogo recién limpiado.
- Una categoría vacía no está en el sitemap ni se indexa; al recibir su primer producto vuelve sola, sin tocar código.
- Los videos en archivo ocupan el almacenamiento de Supabase del dueño; las fotos siguen en la base. La credencial de la tienda no toca el almacenamiento: los archivos se sirven por su URL pública.
