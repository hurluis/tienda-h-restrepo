# ADR-0016: Correcciones del cliente al prototipo (paleta, tipografía y simplificación)

## Estado

Aceptada. Los rótulos de condición cambiaron con el [ADR-0021](0021-videos-categorias-y-condiciones.md): "Como nuevo" pasó a "Reacondicionada" y "Segunda mano" a "Importada de segunda" (los códigos y las URL no cambian), la guía "Compra por condición" usa íconos y colores en lugar de fotos de ejemplo, y el bloque "Sobre este equipo" de la ficha pasó a "Sobre este artículo". El 2026-11-05 las garantías de la ficha cedieron su lugar al aviso de tarjetas y el estado abierto o cerrado al texto fijo "Abierto 24/7". Ver el historial.

La agrupación y el selector de versiones se rigen por el [ADR-0024](0024-variantes-de-producto-administradas-desde-el-panel.md), que reemplaza cualquier referencia anterior a alternativas por condición. Las demás decisiones siguen vigentes.

## Fecha

2026-10-17

## Contexto

El cliente revisó el prototipo aprobado y entregó correcciones ([docs/product/correcciones-2026-10](../product/correcciones-2026-10/README.md)). Además pidió, a través del equipo:

- Tonos más claros, sin colores oscuros, siguiendo principios de diseño como los de Apple.
- El verde **#96d63e** para los botones y el color de marca.
- Tipografía parecida en tamaño y forma a la de Amazon en cada sección.

## Decisión

### Interpretación de cada corrección

| Corrección del documento                                                | Cómo se resolvió                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Botón verde para los colores #96d63e"                                  | `--lime: #96d63e` en botones, insignia de destacado y acentos, siempre con texto oscuro (contraste 9.6:1)                                                                                                                                                                                                                                   |
| "Quitar lo de agotados" (imagen 1: filtro "Ocultar agotados")           | Se eliminó el filtro de la interfaz, de la consulta del catálogo y de la URL. Los productos agotados siguen existiendo (requisitos A4 y C15) y se muestran al final                                                                                                                                                                         |
| "Revisar bien lo de segunda mano" (imagen 2)                            | "B/N" ya no se parte en dos líneas (se une con un carácter invisible después de la barra); la insignia de segunda mano usa un ícono propio (flechas en círculo) en vez de la llave, que sugería reparación; colores de condición más claros con texto AA                                                                                    |
| "Ver para que no se vea muy blanco"                                     | Fondo de página gris claro (#f5f5f7), tarjetas blancas con sombra leve y la foto de cada producto sobre un recuadro gris dentro de la tarjeta                                                                                                                                                                                               |
| "Quitar los íconos de WhatsApp" (imagen 3)                              | Se quitó el ícono de WhatsApp de las **tarjetas** (el cuadrito junto a "Agregar": la tarjeta solo dice "Agregar al carrito") y el acceso "Pedidos por WhatsApp · 300 000 0000" del encabezado. Se conservan el botón flotante redondo con el logo de WhatsApp (sección 2.1) y el ícono dentro de los botones con texto "Pedir por WhatsApp" |
| "Integrar lo de las ofertas y el panel de arriba negro"                 | El encabezado del prototipo se conserva completo en versión clara y translúcida: menú (celular), logo, buscador, "Tienda en Medellín · Cómo llegar", **Ofertas** como acceso destacado en verde y Carrito con contador. Solo sale "Pedidos por WhatsApp" y la franja negra de categorías                                                    |
| "Quitar lo que dice 30 productos o la cantidad de productos" (imagen 4) | Se quitó el "30 productos" del encabezado del catálogo. Los números junto a cada opción del panel de filtros se conservan, como en el prototipo y en las tiendas de referencia. Los lectores de pantalla siguen escuchando cuántos resultados hay                                                                                           |
| "Hay unas fichas más grandes que otras" (imagen 5)                      | Las tarjetas de una fila miden lo mismo y sus franjas (foto, insignias, título, referencia, precio y botón) se alinean estirando la celda a la fila y pegando precio y botón al fondo (hasta 2026-11-06 con `subgrid`; ver el historial), también en los carruseles. Todas las tarjetas tienen el mismo botón "Agregar al carrito"          |
| "Quitar este texto" (imágenes 6 y 7)                                    | Se quitó la franja "Fotocopiadoras e impresoras en Medellín…"; el H1 se conserva oculto para buscadores y lectores de pantalla (SEO, requisito N2). Se quitó "Precio(s) con IVA incluido" junto a los precios; la aclaración queda en el pie                                                                                                |
| "Quitar este panel de acá" (imagen 8: franja negra de categorías)       | Eliminada. Las categorías siguen en el menú del celular, en los círculos del inicio, en el panel de filtros y en el pie                                                                                                                                                                                                                     |

### Paleta (patrones de Apple)

Fondo `#f5f5f7`, tarjetas blancas con sombra `0 4px 16px rgb(0 0 0 / 6%)`, texto `#1d1d1f` / `#424245` / `#6e6e73`, divisores `#e8e8ed`, botones en píldora, encabezado blanco translúcido con desenfoque, pie claro. Verde de enlaces `#3a7d14` (5.09:1). Todos los pares de texto cumplen AA; el borde de controles `#86868b` cumple 3:1. Ningún fondo es oscuro: el filtro seleccionado va en verde pálido con contorno verde (como la alternativa de condición actual) y la insignia "Agotado" en blanco con contorno gris.

### Tipografía (medida en Amazon)

Se midieron los estilos calculados de amazon.com (inicio, resultados y ficha) en escritorio y celular el 2026-10-17. Amazon usa **Amazon Ember**, de uso exclusivo de Amazon. Se compararon 10 fuentes abiertas con el mismo texto de una ficha de Amazon: **Roboto** es la más cercana en ancho (586 px frente a 588 px de Ember) y en forma ("a" de dos pisos, "g" de un piso, trazo neutro).

| Sección                | Amazon                                                                | Tienda                          |
| ---------------------- | --------------------------------------------------------------------- | ------------------------------- |
| Texto general          | 14/20 escritorio, 16/20 celular                                       | igual                           |
| Título en tarjeta      | 16/24 (cuadrícula) y 18/24 (lista) escritorio, 14/20 celular, regular | 16/24 y 14/20, regular          |
| Precio                 | 28 px regular, signo de 13 px; 18/10 en celular                       | igual                           |
| Precio anterior        | 12-13 px gris                                                         | 12 px                           |
| Título de sección      | 24/32 negrita (inicio), 20/28 (resultados)                            | 24/32 escritorio, 20/28 celular |
| Título de ficha        | 24/32 regular                                                         | 24/32 escritorio, 20/28 celular |
| "Sobre este artículo"  | 20/24 negrita                                                         | 20/24 negrita                   |
| Insignias, referencias | 12/16                                                                 | 12/16                           |
| Botones                | 16 px celular, 14 px escritorio ("Agregar al carrito")                | igual                           |
| Accesos, chips, campos | sin medida propia                                                     | 14 px; campos de texto en 16 px |

El texto general usa 16/20 en celular, el interlineado de Amazon, y no 16/22. Se volvió a medir el 2026-10-17 en una ficha pública de amazon.com en celular: cuerpo, viñetas de "About this item" y descripción van en 16/20. Los párrafos de la ficha de la tienda son cortos (viñetas de una o dos líneas, recuadros de condición y financiamiento), así que 20 px no compromete la lectura, y en celular esos textos pasan de 14 a 16 px, que se lee mejor que el interlineado amplio con letra pequeña. Los campos de texto quedan en 16 px en todo tamaño porque Safari de iPhone y iPad amplía la página al enfocar uno más pequeño. Todo tamaño de letra sale de los tokens `--text-*` y `--leading-*`; solo el logotipo tiene medidas propias.

### Ficha en celular

Se reordenó como Amazon: foto, título, estado y condiciones; luego precio y botón de pedido; al final descripción y especificaciones. En escritorio la caja de compra queda fija a la derecha.

### Corrección de la interpretación (2026-10-17, misma fecha)

La primera versión de estas correcciones quitó de más: la app de React aún no tenía todos los elementos del prototipo y, al aplicar los puntos 5, 6 y 7, se retiraron cosas que el cliente no pidió quitar. El equipo lo aclaró y se restituyó todo el prototipo con solo las correcciones de la tabla:

- Encabezado completo (Cómo llegar, Ofertas, Carrito con contador) y menú lateral en celular.
- Botón flotante de WhatsApp y "Volver arriba".
- Inicio: carrusel de ofertas, categorías en círculos con foto, recién llegados, "Compra por condición" y "Visita la tienda en Medellín" con estado abierto o cerrado, horario, "Cómo llegar" y mapa (en tonos claros). Desde el 2026-11-05 el estado y el horario son un solo texto fijo, "Abierto 24/7" (ver el historial).
- Catálogo: panel lateral de filtros con casillas y conteos, hoja de filtros en celular, accesos rápidos, orden y filtros activos con "Limpiar todo".
- Ficha: galería con flechas y miniaturas, selector de condición, cantidad, "Agregar al carrito", garantías, barra fija de compra en celular y carrusel de relacionados. Desde el 2026-11-05, en lugar de las garantías va el aviso de tarjetas (ver el historial).
- Carrito ([ADR-0017](0017-carrito-en-cookie.md)) y página de contacto con cotización por correo, WhatsApp y ubicación.

Se mantienen la paleta clara y la tipografía de este ADR, que el cliente aprobó.

Una segunda revisión comparó elemento por elemento el prototipo con la app y restituyó lo que aún faltaba o se comportaba distinto: en el pie, "Política de tratamiento de datos", "Redes sociales" y el año; en "Visita la tienda", los botones de redes sociales; en el encabezado, el contador "0" del carrito en escritorio y la búsqueda actual en el buscador; en el catálogo, la hoja de filtros que sigue abierta al elegir una categoría; en la ficha, la barra fija mientras el botón principal no se ve, "Ya está en tu carrito" (y "En el carrito" en la tarjeta) tras agregar una pieza única y "en la tienda de Medellín"; en el carrito, "N productos" y el aviso "Producto quitado del carrito"; en contacto, el foco en el primer campo por corregir y el botón a lo ancho. El aviso emergente y la etiqueta del botón flotante pasaron a fondo claro.

## Alternativas consideradas

- **Mantener el encabezado negro de la marca**: contradice el pedido de tonos claros. Rechazada; el logotipo cambia la palabra a tinta oscura sobre fondo claro y conserva la espiral verde.
- **Usar Arial (el respaldo de Amazon)**: es lo que ve quien no tiene Amazon Ember, pero en pantallas Windows y Android se ve distinta y menos cuidada. Rechazada a favor de Roboto, servida desde el propio sitio.
- **Inter para todo el texto**: la más usada por interfaces generadas con IA (requisito N4) y 5 % más ancha que Ember. Rechazada para el texto; desde 2026-10-31 se usa solo en la cifra del precio, por decisión del dueño (ver el historial).
- **Quitar del todo el H1 del inicio**: perjudica el SEO local (N2). Rechazada; se oculta visualmente.
- **Ocultar los productos agotados del catálogo**: contradice A4 y C15. Rechazada; solo se quitó el filtro.

## Consecuencias

- DESIGN.md describe ahora el sistema del código, no el del prototipo.
- El logo de WhatsApp queda solo en el botón flotante y en los botones que abren el chat; nunca en las tarjetas.
- Las pruebas de extremo a extremo verifican las correcciones en el inicio y el catálogo (sin "30 productos", sin "Ocultar agotados", sin "Precios con IVA incluido", sin WhatsApp en las tarjetas, tarjetas del mismo alto) y que los elementos del prototipo sigan ahí (botón flotante, volver arriba, filtros, menú, carrito y contacto).

## Historial

- 2026-10-17: versión inicial y corrección de la interpretación del mismo día.
- 2026-10-26: por decisión del cliente, lo que aquí se llama "segunda mano" y "como nuevo" se muestra hoy como "Importada de segunda" y "Reacondicionada", y el bloque "Sobre este equipo" de la ficha pasó a "Sobre este artículo" ([ADR-0021](0021-videos-categorias-y-condiciones.md)). La paleta, la tipografía y el resto de las correcciones siguen vigentes.
- 2026-10-27: el acceso del encabezado "Tienda en Medellín · Cómo llegar" pasó a "Contacto" (con "Visítanos o escríbenos"), porque la página a la que lleva reúne ubicación, correo y WhatsApp; "Cómo llegar" sigue como botón dentro de esa página. La nota "Imagen ilustrativa." de la galería se quitó y las fotos se abren ampliadas.
- 2026-10-27 (después): por pedido del cliente, la foto se amplía dentro de su propio recuadro y no a pantalla completa; en escritorio el aumento sigue al puntero y en celular se arrastra con el dedo. La flecha de las migas pasó a decir "‹ Volver" para que se note que la página tiene su propio regreso.
- 2026-10-28: la foto pulsada se abre en un panel grande sobre la ficha, sin ocupar toda la pantalla (como en Amazon), con el nombre del producto, miniaturas y botones de lupa para acercar y alejar; dentro del panel, pulsar la foto activa la lupa del día anterior. El mismo día el panel sumó la pestaña "Videos", como la de Amazon.
- 2026-10-31: por decisión del dueño, la **cifra del precio** (y su signo "$") pasa a **Inter 500** con cifras tabulares; el resto de la interfaz sigue en Roboto. Alcance: tarjetas y carriles, destacado, caja de compra y barra fija de la ficha, cajas de alternativas de condición, subtotales y total del carrito, y los precios del panel (lista, vista previa de descuento). El precio anterior tachado, "Ahorras", "Oferta hasta" y los textos alrededor no cambian. La decisión de 2026-10-17 contra Inter se refería al texto corrido y sigue vigente para él.
  - **Cómo se carga.** `next/font/google` en `src/app/layout.tsx`, junto a Roboto: solo el peso 500, subconjunto `latin`, `display: "swap"`, variable CSS `--font-inter` y la fuente de respaldo con `size-adjust` que calcula `next/font` ("Inter Fallback", sobre Arial). Se sirve desde el propio dominio; la CSP no cambia (`font-src 'self'`). Los CSS de componentes usan solo los tokens `--font-price` y `--weight-price` (`src/shared/ui/tokens.css`).
  - **`preload: false`, medido.** La foto es el LCP del inicio y de la ficha; precargar Inter (24 KB) le quita ancho de banda. Medición con la misma metodología antes y después (compilación de producción con el catálogo de demostración, Pixel 7, CPU x4, red "Slow 4G" de 1,6 Mb/s y 150 ms, caché vacía, 5 corridas por página, medianas):

    | Página            | Antes (2 series) | Con precarga | Sin precarga (2 series) |
    | ----------------- | ---------------- | ------------ | ----------------------- |
    | `/` (LCP)         | 704 / 712 ms     | 780 ms       | 704 / 708 ms            |
    | `/catalogo` (LCP) | 2348 / 2344 ms   | 2468 ms      | 2448 / 2456 ms          |
    | Ficha con oferta  | 680 / 680 ms     | 872 ms       | 676 / 676 ms            |
    | CLS (las tres)    | 0                | 0 a 0,0002   | 0 a 0,0002              |

    Con precarga el LCP empeora en las tres páginas (hasta +190 ms en la ficha); sin ella, el inicio y la ficha quedan igual que antes y el CLS sigue por debajo de 0,01. En `/catalogo` el LCP es un párrafo que llega por streaming, no la foto, y sube unos 105 ms con o sin precarga: es el costo de bajar los 24 KB de Inter por la misma red (al bloquear la descarga de la fuente, vuelve a 2344 ms). Una fuente local reducida a cifras y signos (unos pocos KB) lo eliminaría; queda como mejora posible si el dueño lo considera necesario. (2026-11-02: descartada. Con las fotos en AVIF, bloquear Inter por completo cambia el LCP entre 0 y 30 ms; ver [ADR-0022](0022-rendimiento-de-carga.md).)

  - **Ancho a 320 px.** Se verificó con la oferta de 8 dígitos de la demostración ($31.410.000, y $10.400.000) y con la etiqueta "Importada de segunda" puesta a la fuerza en tarjeta y en las cajas de alternativas: sin elementos fuera de la pantalla ni de su tarjeta en tarjeta, ficha, barra fija y carrito. La prueba e2e de 320 px ahora incluye esas dos fichas y el carrito con la oferta de 8 dígitos.
  - **Prueba.** `e2e/storefront.spec.ts` comprueba que la cifra del precio de una tarjeta use Inter, peso 500 y cifras tabulares, y que el título siga en Roboto.
- 2026-11-05: tres correcciones del cliente antes de publicar la vista previa.
  - **Aviso de tarjetas.** Debajo de los botones de la ficha se quitaron los tres textos ("El mensaje llega con el nombre, la referencia y el precio del producto.", "Puedes verlo en la tienda de Medellín antes de comprar." y "Antes de comprar te confirmamos por WhatsApp el estado y la garantía.") con sus íconos de WhatsApp, tienda y escudo. En su lugar, en la caja de compra de la ficha y en el resumen del carrito, va el aviso informativo "Recibimos todas las tarjetas, débito y crédito." (`STORE.paymentNotice`, componente `PaymentNotice` de `shared/ui`): sin botones ni enlaces, porque la página no cobra; fondo `lime-pale`, borde `lime-line`, ícono de tarjeta en `green` y texto 14/20 de peso 500 en `ink`.
  - **Horario fijo.** El horario de ejemplo y el estado "Abierto ahora" o "Cerrado ahora", que se calculaba con la hora de Colombia, se reemplazaron por el texto fijo "Abierto 24/7" (`STORE.hours`) en el pie, en "Visita la tienda" (sin la fila "Horario", que repetía el estado), en el encabezado de contacto ("Abierto 24/7. Cotiza por correo, escríbenos por WhatsApp o visítanos.") y en los datos del negocio de las páginas legales. La versión de los Términos y la Política no cambió: el horario es un dato de identificación, no una condición.
  - **Videos como archivo.** El panel sube videos MP4 o WebM desde el celular o el computador, con barra de avance y mensajes de error propios ([ADR-0023](0023-subida-de-videos-desde-el-panel.md)).
- 2026-11-06: las tarjetas de producto dejan de usar `subgrid`. El dueño mandó dos capturas en celular donde la última fila de tarjetas se sobreponía al elemento siguiente (el título "Compra por condición" y el pie de página): la rejilla quedaba más baja que sus tarjetas. No se reprodujo en Chrome 152 ni 156 de escritorio ni en emulación de celular, ni con el catálogo real de producción; la causa se atribuye al `subgrid` anidado en dos niveles (celda y tarjeta) con tres espacios entre filas distintos (el de la rejilla, 0 en la celda y 6 px en la tarjeta), que algunos navegadores de celular dimensionan mal. Ahora la celda de la rejilla es un contenedor flexible que se estira a la fila y la tarjeta es una columna flexible: el alto de la rejilla siempre sale del de sus tarjetas, en cualquier navegador. Se conserva que las tarjetas de una fila midan lo mismo y que precio y botón queden alineados abajo; el título reserva dos líneas, y la referencia de tarjetas vecinas con títulos o insignias de distinto largo puede quedar una línea más arriba o abajo (antes se alineaba con `subgrid`). El pie sumó espacio inferior para que el botón "Subir" no tape su última línea.
- 2026-11-06 (mismo día, otras correcciones del dueño en celular):
  - **Carruseles solo horizontales.** "Ofertas vigentes", "También te puede interesar" y los círculos de categorías ya no se mueven en diagonal: `overflow-y: hidden` y `overscroll-behavior-x: contain`. En celular el carrusel muestra dos tarjetas y un asomo de la tercera (62 % bajo 350px); con una o dos tarjetas, llenan el ancho.
  - **Hoja de filtros con borrador.** En celular las casillas ya no recargan la página una por una: se elige con calma y "Ver resultados" aplica todo de una vez y cierra. X, velo y Escape descartan lo elegido, y "Limpiar" solo vacía la selección. El panel lateral de escritorio sigue aplicando cada casilla al instante.
  - **Página solo clara.** La tienda no tiene tema oscuro y el logotipo es transparente con el nombre oscuro. La página declara `color-scheme: only light` (CSS y metaetiqueta) para que el oscurecimiento automático del navegador del celular no lo vuelva una caja blanca ni deje el nombre invisible. Es una petición al navegador: algunos navegadores de Android con modo oscuro forzado pueden no respetarla.
  - **Precio que cabe en la tarjeta.** En tarjetas angostas, como las cuatro columnas del catálogo a 1024px, un precio de ocho dígitos ("$31.410.000") se salía de la tarjeta. Ahora la cifra baja de tamaño solo hasta caber (`PriceTag` con `fit`); los precios cortos no cambian. Los accesos rápidos del catálogo y las alternativas de condición de la ficha también se desplazan solo en horizontal.
- 2026-12-01: el cliente pidió ordenar la rejilla de productos del inicio por precio. La sección, con el título «Algunos de nuestros productos», muestra hasta 20 productos disponibles por precio vigente descendente, con una sola tarjeta por grupo de variantes (como el catálogo) y sin el producto que ya está en el destacado. «Ver catálogo» abre el listado con ese mismo orden.

- 2026-12-04: por pedido del dueño, la aceptación de los Términos y la Política de privacidad pasa del ingreso a la tienda al envío del pedido por WhatsApp (carrito, ficha y barra móvil, destacado). La navegación, agregar al carrito y los enlaces de contacto quedan libres. Si falta la cookie vigente, el modal ofrece dos casillas y permite Cancelar o Escape sin guardar ni enviar; al aceptar guarda la misma cookie y continúa con el mismo botón y cantidad. El servidor exige también la aceptación vigente antes de armar el pedido, con una lectura común que no decodifica dos veces la cookie. La cookie no cambia (nombre, valor, duración, atributos). En la misma fecha, por decisión del dueño, GA4 carga para todos los visitantes desde la primera visita, sin esperar la aceptación; los Términos (secciones 1, 5 y 14) y la Política (secciones 3, 4, 5 y 10) se actualizaron para explicar la medición y la aceptación al pedir, con nueva vigencia (2026-12-04): quien aceptó una versión anterior vuelve a ver las casillas en su próximo pedido. El formulario de cotización conserva sus propias aceptaciones. Ver [orden 0004](../tareas/0004-aceptacion-legal-al-pedir.md).
