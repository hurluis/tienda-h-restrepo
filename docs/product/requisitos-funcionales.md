> Documento del cliente convertido a Markdown. Fuente: "Requisitos TiendaJorgeHRestrepo.docx". No editar el contenido: los cambios de alcance se registran en `docs/roadmap.md` y en ADRs.

**Requisitos del proyecto**

Catálogo web con pedidos por WhatsApp - Jorge H. Restrepo

# 1. Descripción general

Página web tipo tienda para vender fotocopiadoras e impresoras, nuevas, como nuevas y de segunda mano. Por ahora **no se compra por la página**: el cliente ve el catálogo, arma su pedido y lo envía por WhatsApp. La arquitectura debe quedar lista para agregar un método de pago en el futuro sin rehacer el sistema.

El sistema tiene tres partes:

* **Web pública:** lo que ve el cliente. No tiene login.
* **Ruta secreta de administración:** panel oculto, solo para el desarrollador y el dueño.
* **Base de datos:** guarda productos, imágenes, categorías y pedidos.

**Principio clave:** los clientes nunca inician sesión. Cuando se agreguen pagos, el cliente pagará como invitado (nombre, celular y correo).

# 2. Web pública

## 2.1 Páginas

| **Página** | **Contenido** |
| --- | --- |
| Inicio | Producto destacado a pantalla grande (ver 2.4), ofertas vigentes, categorías, productos recientes, botón de WhatsApp, ubicación y redes sociales. |
| Catálogo | Lista de productos con filtros por categoría, condición (Nuevo / Como nuevo / Segunda mano), ofertas y financiamiento, y búsqueda. |
| Detalle de producto | Fotos, especificaciones, precio, etiqueta de condición (Nuevo / Como nuevo / Segunda mano), estado (disponible / agotado) y botón **Pedir**. |
| Carrito | Productos agregados y botón para enviar el pedido completo por WhatsApp. |
| Contacto | Ubicación de la tienda presencial, formulario de cotización por correo, WhatsApp y redes sociales. |

## 2.2 Requisitos funcionales del cliente

| **ID** | **Requisito** |
| --- | --- |
| C1 | Mostrar el catálogo de los productos que se venden. |
| C2 | Ver las especificaciones y los detalles de cada producto. |
| C3 | Ver las imágenes del producto. |
| C4 | Filtrar por categorías. |
| C5 | Pedir por WhatsApp. |
| C6 | Al entrar a un producto y pulsar **Pedir**, enviar ese producto por WhatsApp. |
| C7 | Agregar productos al carrito y, al pedir por WhatsApp, enviar el carrito completo en el mensaje. |
| C8 | Mostrar la ubicación de la tienda presencial. |
| C9 | Enviar solicitudes de cotización por correo. |
| C10 | Mostrar las redes sociales. |
| C11 | No mostrar el botón de login; debe estar escondido. |
| C12 | **(Nuevo)** Condición del producto: cada producto se marca como **Nuevo**, **Como nuevo** o **Segunda mano**, con etiqueta visible en el catálogo y en el detalle. |
| C13 | **(Nuevo)** Filtro por condición (Nuevo / Como nuevo / Segunda mano), combinable con el filtro de categorías. |
| C14 | **(Nuevo)** En Como nuevo y Segunda mano, mostrar el estado del equipo (por ejemplo: reacondicionado, observaciones) y fotos reales del equipo. |
| C15 | **(Nuevo)** Los equipos Como nuevo y Segunda mano suelen ser piezas únicas: al venderse pasan a Agotado. |
| C16 | **(Nuevo)** Producto destacado: cuando el administrador destaca un producto, aparece al inicio de la página a pantalla grande, como un producto (no como un anuncio emergente). Ver 2.4. |
| C17 | **(Nuevo)** Descuentos: si un producto tiene descuento, se muestra el precio original tachado, el precio con descuento y el porcentaje de ahorro. |
| C18 | **(Nuevo)** Promociones con fecha: la oferta muestra "Oferta hasta el [fecha]" y, al llegar esa fecha, el precio vuelve solo al normal. |
| C19 | **(Nuevo)** Financiamiento: los productos que aceptan financiamiento llevan la etiqueta "Acepta financiamiento" en el catálogo y en el detalle. Las condiciones se acuerdan por WhatsApp. |
| C20 | **(Nuevo)** Filtros adicionales: "En oferta" y "Con financiamiento". |

## 2.3 Mensaje de WhatsApp

El botón de pedido abre WhatsApp con un mensaje ya escrito que incluye, por cada producto: nombre, referencia, condición, cantidad, precio aplicado (con la oferta vigente, si la hay), si acepta financiamiento y enlace al producto. Así el empresario recibe los datos completos sin que el cliente tenga que escribirlos.

## 2.4 Producto destacado en el inicio

Cuando sale un producto nuevo en la tienda, se puede mostrar al inicio de la página como una sección grande de promoción, al estilo de las tiendas en línea. **No es una ventana emergente**: no hay botón de cerrar (X) ni tapa el contenido.

* Se ve como un producto: foto grande, nombre, etiqueta de condición, precio y botón **Pedir**.
* Ocupa la pantalla grande al entrar a la página.
* Si el cliente baja, la página continúa normal con su catálogo y demás secciones; no se queda fijo ni lo persigue.
* Si el administrador quita el destacado (o llega su fecha de fin), esa sección desaparece y la página sigue normal, sin huecos ni cambios de diseño.
* Si hay varios destacados, se muestran uno debajo de otro o en carrusel (por definir); lo recomendado es uno a la vez.
* Si el producto destacado se agota, deja de mostrarse como destacado automáticamente.
* Debe verse bien en móvil y en computador.

## 2.5 Descuentos, promociones y financiamiento

## Descuentos y promociones

* El administrador puede poner un descuento a un producto como porcentaje (por ejemplo 15%) o como precio final.
* Cada promoción tiene fecha de fin ("hasta tal día") y, opcionalmente, fecha de inicio. La promoción termina al final de ese día, en hora de Colombia.
* El cliente ve el precio original tachado, el precio de oferta, el porcentaje y la fecha límite.
* Al vencer la promoción, el precio vuelve solo al normal. El administrador no tiene que hacer nada.
* El sitio calcula el precio vigente en el servidor, para que nadie pueda alterarlo desde el navegador.
* Un producto en oferta puede ser también el producto destacado del inicio.

## Financiamiento

* Cada producto tiene un interruptor "Acepta financiamiento" y una nota opcional (por ejemplo: "Consulta las condiciones por WhatsApp").
* Por ahora es informativo: la página no calcula cuotas ni procesa créditos. Las condiciones se acuerdan con el empresario por WhatsApp.
* El mensaje de WhatsApp indica que el producto acepta financiamiento, para que el cliente pueda preguntar.

# 3. Ruta secreta de administración

El panel vive en una ruta que no está enlazada en ninguna parte de la web pública, con un nombre poco obvio (por ejemplo /gestion-x7k2/login, no /admin ni /panelAdministrador). La ruta oculta es solo una capa extra: **la seguridad real está en el login y en la validación del servidor.**

## 3.1 Medidas de seguridad

1. Contraseña larga y única (16 caracteres o más), guardada en un gestor de contraseñas.
2. Contraseñas guardadas con hash seguro (bcrypt ), nunca en texto plano.
3. Límite de intentos fallidos
4. HTTPS obligatorio en toda la página.
5. Validar la sesión en el servidor en cada acción (crear, editar, borrar). No basta con ocultar pantallas.
6. Cookies de sesión seguras (HttpOnly, Secure, SameSite) con expiración razonable.
7. La ruta lleva noindex y no se escribe en robots.txt, para que Google no la muestre.
8. Dos usuarios separados (desarrollador y dueño), para poder quitar un acceso sin cambiar el otro.

## 3.2 Requisitos funcionales del administrador

| **ID** | **Requisito** |
| --- | --- |
| A1 | Modificar los productos disponibles. |
| A2 | Agregar productos sin complejidad: solo nombre, precio, categoría y foto son obligatorios; lo demás es opcional. |
| A3 | Habilitar o deshabilitar (ocultar) productos. |
| A4 | Marcar productos como agotados. |
| A5 | El empresario recibe los datos complejos (pedidos y cotizaciones) por WhatsApp. |
| A6 | **(Nuevo)** Marcar cada producto como Nuevo, Como nuevo o Segunda mano y registrar su estado. |
| A7 | **(Nuevo)** Panel de administrador muy bueno y cómodo desde el celular, con búsqueda por nombre o referencia, filtros por categoría y estado, edición rápida de precio y botones de visible / agotado. |
| A8 | **(Nuevo)** Ver el historial de pedidos registrados. |
| A9 | **(Nuevo)** Destacar o quitar el destacado de un producto con un solo botón, con fecha de fin opcional. |
| A10 | **(Nuevo)** Poner un descuento (porcentaje o precio final) con fecha de fin y, opcionalmente, fecha de inicio. Ver el precio resultante antes de guardar. |
| A11 | **(Nuevo)** Marcar si un producto acepta financiamiento y escribir una nota opcional. |
| A12 | **(Nuevo)** Quitar una promoción en cualquier momento, antes de su fecha de fin. |
| A13 | **(Nuevo)** Opcional: aplicar un descuento a varios productos o a toda una categoría a la vez. |

# 4. Base de datos

## 4.1 Tablas

| **Tabla** | **Campos principales** |
| --- | --- |
| categories | id, nombre |
| products | id, ref, nombre, descripción, especificaciones, precio\_cop (entero), categoría, **condición** (nuevo / como\_nuevo / segunda\_mano), **notas\_condición**, estado (disponible / agotado / oculto), **destacado** (sí / no), **destacado\_hasta** (opcional), **precio\_promo\_cop** (opcional), **promo\_desde** (opcional), **promo\_hasta** (opcional), **acepta\_financiamiento** (sí / no), **nota\_financiamiento** (opcional), fecha\_actualización |
| product\_images | id, producto, url, orden |
| orders | id, **channel** (whatsapp / online), estado, nombre, celular, correo, total\_cop, estado\_pago (vacío hoy), referencia\_pago (vacío hoy), fecha |
| order\_items | id, pedido, producto, cantidad, precio\_unitario\_cop |
| admin\_users | id, nombre, correo, password\_hash, rol (desarrollador / dueño), intentos\_fallidos, bloqueado\_hasta |

## 4.2 Reglas de diseño

* Precios guardados como números enteros en pesos colombianos.
* Cada producto tiene un estado: disponible, agotado u oculto.
* El precio de cada ítem se copia al pedido, para no alterar el historial si el precio cambia después. Se copia el precio realmente aplicado (con oferta, si estaba vigente).
* El precio vigente se calcula comparando la fecha actual con promo\_desde y promo\_hasta; no hace falta ningún proceso que "apague" la oferta.
* Las imágenes se guardan redimensionadas, con fondo blanco y tamaño consistente.

# 5. Pedidos y preparación para pagos

Cada pedido se guarda en la tabla orders con un campo channel. Así, cuando llegue el pago en línea, solo se agrega el paso de la pasarela.

| **Valor de channel** | **Cuándo se usa** |
| --- | --- |
| whatsapp | Hoy. El cliente envía el carrito por WhatsApp y el pedido queda registrado. |
| online | Futuro. El cliente paga en la página mediante una pasarela (por ejemplo Wompi, ePayco o Mercado Pago). |

**Flujo futuro con pago:** pedido, pasarela de pago, confirmación automática y estado pagado. Sin cuentas de cliente.

# 6. Requisitos no funcionales

| **ID** | **Requisito** |
| --- | --- |
| N1 | Que al buscar en Google un producto del catálogo aparezca la página (una URL propia por producto, generada en el servidor). |
| N2 | Que al buscar "impresoras Medellín" aparezca la página. |
| N3 | Que funcione correctamente. |
| N4 | Que la página no parezca hecha con IA. |
| N5 | Sencilla, que parezca una tienda real de verdad. |
| N6 | Diseño bonito tanto en móvil como en computador. |
| N7 | Seguridad del panel según la sección 3.1. |

# 7. Resumen

| **Opción** | **Descripción** | **Conviene cuando** |
| --- | --- | --- |
| A. Base de datos + panel propio | Web pública, base de datos y panel en la ruta secreta. | Costo bajo y control total; más trabajo de desarrollo. |

**Decisión pendiente:** elegir entre las opciones anteriores. Con unos 40 productos y pedidos solo por WhatsApp, una base de datos sin Shopify es suficiente; Shopify se justifica solo si los pagos serán pronto.

# 8. Alcance por fases

| **Fase** | **Contenido** |
| --- | --- |
| 1 - Catálogo + WhatsApp | Secciones 2, 3, 4 y 6. Los pedidos se registran con channel = whatsapp. |
| 2 - Pagos en línea | Integrar pasarela, pedidos con channel = online y confirmación automática del pago. Cliente como invitado. |

# 9. Diseños de referencia
![Referencia 1](referencias/referencia-1.png)

![Referencia 2](referencias/referencia-2.png)

![Referencia 3](referencias/referencia-3.png)

Tener en cuenta que los diseños presentados se ven para computador, pero se debe de ver igual de bien en celular(Mucho mejor que se vea en celulares). Se tiene que ver bien en ambos dispositivos.

Los diseños presentados es para destacar la arquitectura, el producto como tal tiene que ser de acuerdo a una tienda de impresoras y no de tecnología.

![Referencia 4](referencias/referencia-4.png)

![Referencia 5](referencias/referencia-5.png)

![Referencia 6](referencias/referencia-6.png)