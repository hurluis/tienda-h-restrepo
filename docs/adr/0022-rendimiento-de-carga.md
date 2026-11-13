# ADR-0022: Rendimiento de carga: fotos AVIF, ficha sin Suspense y JavaScript por ruta

## Estado

Aceptada. Excepción al punto 5 del [ADR-0006](0006-renderizado-y-cache.md) para la ficha de producto.

El selector de condición pasa a ser un selector de variantes por enlaces ([ADR-0024](0024-variantes-de-producto-administradas-desde-el-panel.md)); se conserva el prerender de la ficha y la carga por ruta descritos aquí.

## Fecha

2026-11-02

## Contexto

El dueño pidió los mejores tiempos de carga posibles en celular y escritorio sin romper nada. Se midió antes y después de cada cambio con el método del ADR-0016 (historial 2026-10-31): compilación de producción servida con `next start`; celular Pixel 7 con CPU ×4 y red "Slow 4G" (1,6 Mb/s, 150 ms) emulada por CDP; escritorio sin limitación; caché del navegador vacía y la del servidor caliente; 5 corridas por página y medianas. Se midió con el catálogo de demostración y con el catálogo real de Supabase en solo lectura (solo peticiones GET; el rol `tienda_app` no puede escribir el catálogo sin una sesión del panel).

Lo que mostraron los datos:

- En celular el LCP es una foto en casi todas las páginas y se define por cuántos bytes compiten con ella. La foto de la ficha de papel fotográfico (87 KB en WebP a 1200 px) tardaba 2,46 s.
- La ficha mostraba el esqueleto y React aplazaba el producto hasta 300 ms. Un límite `<Suspense>` con más de ~12 KB de HTML, React lo manda aparte (`$RC`) y, si el navegador ya pintó el armazón, agrupa la aparición en tandas de 300 ms. Pasaba en visitas repetidas (FCP ~190 ms, LCP ~520 ms) y en parte de las cargas de escritorio (LCP de 40 ms o de 360 ms según la corrida).
- Cada página de la tienda bajaba el código de cliente de la galería, el panel de fotos ampliado, los videos y los filtros del catálogo (unos 8 KB comprimidos), porque las páginas importaban el índice de `catalog/presentation`, que los reexportaba.
- El inicio real no tiene destacado ni ofertas: las dos primeras tarjetas de "Recién llegados" quedan arriba en celular, pero su foto se cargaba en diferido (LCP 1,63 a 1,86 s).
- El carrito hacía dos consultas a la base una tras otra.

## Decisión

1. **Fotos en AVIF.** `images.formats` pasa a `["image/avif", "image/webp"]`; la calidad sigue en 75. Con la misma calidad visual (Next.js ajusta la escala de AVIF para igualar a WebP) las 33 fotos pesan ~42 % menos (1,79 MB → 1,04 MB a 1200 px). Los navegadores sin AVIF reciben WebP.
2. **`sizes` fiel al ancho real** en la foto de la ficha (`88vw` en celular, `31vw` o 430 px en escritorio) y en la del destacado (`82vw` en celular). Antes decían `100vw` y `40vw`: el celular bajaba la foto de 1200 px cuando basta la de 1080 px.
3. **La ficha no envuelve el producto en `<Suspense>`.** Todas las fichas públicas se prerenderizan con `generateStaticParams`, así que el producto y su foto van en el HTML inicial. Se retiró `ProductSkeleton`. Catálogo y categorías siguen con `<Suspense>`, porque dependen de `searchParams`.
4. **El índice de `catalog/presentation` no reexporta la ficha (`ProductDetail`) ni los filtros (`CatalogFilters`, `CatalogSidebar`, `CatalogToolbar`).** La ficha y el catálogo los importan por su archivo. Next.js manda al navegador todo componente de cliente al que una página llega por el índice, aunque no lo use.
5. **El inicio carga de inmediato las dos primeras fotos de "Recién llegados" cuando no hay destacado ni ofertas** (`eagerCount`): en ese caso son el LCP.
6. **El carrito pide precios y fotos a la vez** (`Promise.all`). `getCartProducts()` lee la cookie por su cuenta.

## Resultados

LCP en milisegundos (medianas de 5 corridas). Celular: Pixel 7, CPU ×4, "Slow 4G".

| Página                 | Demo antes      | Demo después | Real antes | Real después |
| ---------------------- | --------------- | ------------ | ---------- | ------------ |
| `/`                    | 720             | 696          | 1856       | 708          |
| `/catalogo`            | 836             | 744          | 1012       | 824          |
| Categoría              | 776             | 692          | 900        | 724          |
| Ficha de equipo        | 704             | 672          | 720        | 680          |
| Ficha de insumo        | 684             | 668          | 1172       | 664          |
| Ficha de papelería     | 2460            | 1208         | 2472       | 1160         |
| `/carrito`             | 644             | 640          | 648        | 640          |
| `/contacto`            | 628             | 628          | 632        | 608          |
| Panel: ingreso         | 684             | 656          | 700        | 664          |
| Panel: lista (demo)    | 652             | 644          | —          | —            |
| Ficha, visita repetida | ~520 (FCP ~190) | ~210         | —          | —            |

En escritorio sin limitación las medianas quedan entre 28 y 72 ms; la ficha deja de tener corridas de ~360 ms. CLS ≤ 0,0005 en todas las páginas medidas salvo el carrito real en escritorio (ver consecuencias). TBT ≤ 20 ms en todas.

## Alternativas medidas y descartadas

- **`experimental.cssChunking: "graph"`**: reparte el CSS por ruta (el panel deja de bajar el de la tienda), pero la tienda transfirió más CSS y empeoró (ficha 668 → 776 ms, contacto 628 → 664 ms). Revertida.
- **Roboto sin precarga**: el FCP mejora ~100 ms en todas las páginas, pero el catálogo y la categoría empeoran 80 a 124 ms (el armazón se pinta antes y React aplaza 300 ms los resultados) y la fuente llega ~650 ms más tarde (más tiempo con la de respaldo). Revertida.
- **`fetchPriority="low"` en las fotos que no son la primera de la galería**: sin cambio medible (1196 frente a 1200 ms). Revertida.
- **Inter reducida a cifras y signos** (pendiente del ADR-0016): con las fotos en AVIF, bloquear Inter por completo cambia el LCP entre 0 y 30 ms. No se paga; además exigiría instalar una herramienta de subconjuntos o descargar la fuente.
- **Sacar del índice de `ordering/presentation` los componentes de cliente**: ahorraría ~2 KB por página; no compensa importar por archivo en más lugares.

## Consecuencias

- Navegar de una tarjeta a una ficha ya no muestra el esqueleto: la página anterior se queda con el indicador de la tarjeta (`LinkPending`) hasta que llega la ficha completa, que en "Slow 4G" llega antes que con el esqueleto (430 frente a 535 ms). Los enlaces a la ficha sin indicador (destacado, carrito, alternativas de condición) no muestran nada mientras tanto.
- Una ficha que no estaba en la compilación (un producto nuevo del panel) se genera en la primera visita sin armazón: esa visita espera la consulta. Las siguientes la reciben prerenderizada. La primera visita a una ficha inexistente sigue respondiendo 200 con `noindex` (deuda del ADR-0006).
- El catálogo y las categorías siguen con el aplazamiento de React en visitas repetidas (LCP ~530 ms con FCP ~195 ms): sus resultados dependen de la URL y deben ir en `<Suspense>`.
- El carrito real sigue moviendo el pie de página en escritorio (CLS 0,21) cuando su contenido llega después del primer pintado; en celular quedó en 0 al pedir las dos consultas a la vez (antes 0,59 sin limitación de red). Evitarlo del todo exige reservar alto (por ejemplo, que el pie quede siempre bajo el primer pantallazo), un cambio de diseño que decide el dueño.
- El optimizador de imágenes codifica AVIF más despacio la primera vez (~160 ms para una foto de 1200 px en el equipo de desarrollo) y guarda una copia por formato (`Vary: Accept`). En Vercel cada formato cuenta como una transformación.
- Un componente nuevo con código de cliente que solo use una página no va en el índice de `presentation` ([guía de arquitectura](../architecture/README.md#convenciones)).
