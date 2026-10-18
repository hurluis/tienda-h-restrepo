# Prompt para la herramienta de diseño: Jorge H. Restrepo, catálogo de papelería + panel de administración

**Cómo usarlo**
1. Completa los datos entre corchetes del bloque **0** (dirección, WhatsApp, correo, horario).
2. En la herramienta de diseño adjunta en el mismo mensaje: el logo (SVG o PNG con fondo transparente, idealmente) y el banner de marca.
3. Copia todo lo que está entre `INICIO DEL PROMPT` y `FIN DEL PROMPT` y pégalo.

En qué se basa:
- **Contenido:** lo que tienen sismadistribuciones.com.co y aniplast.com.co ([analisis-referentes.md](analisis-referentes.md)). El diseño no se parece a ninguno de los dos.
- **Skills del Frontend Kit:**
  - `impeccable`: dirección visual, adaptación a móvil y rendimiento.
  - `soft-skill`: acabado premium (botón dentro de botón, curvas de movimiento, bordes dobles).
  - `taste-skill`: reglas para que no se vea hecho con IA.
  - `minimalist-skill`: contención.
- **Marca y producto:** la identidad que enviaste y las respuestas sobre marca, stack y administrador ([PRODUCT.md](PRODUCT.md)).

---

```text
=== INICIO DEL PROMPT ===

Diseña y prototipa (interactivo y navegable) la web-catálogo de la papelería JORGE H. RESTREPO y su panel de administración.
Prioridad absoluta: MÓVIL. Se diseña primero a 390 px y luego se adapta a tablet y computador.
Debe sentirse inmersiva y de alto nivel, como el producto de un estudio de diseño, pero contenida: nada de animaciones atadas al scroll, parallax, secciones fijadas ni efectos cinematográficos. La inmersión viene del material, el color, la tipografía y la interacción al tocar, no de animaciones pesadas.
Tiene que cargar rápido con mala señal en un celular de gama media.
Idioma: español de Colombia (es-CO), tuteo.

## 0. Datos del negocio
- Nombre comercial: Jorge H. Restrepo [confirmar]
- Ciudad: [CIUDAD]
- Dirección: [DIRECCIÓN COMPLETA]
- WhatsApp (formato internacional, sin + ni espacios): [57XXXXXXXXXX]
- Teléfono fijo: [601 XXX XXXX]
- Correo que recibe las cotizaciones: [correo@dominio.com]
- Horario: [Lunes a viernes 8:00 a. m. a 6:00 p. m.] / [Sábados 8:00 a. m. a 1:00 p. m.] / [Domingos cerrado]
- Redes: [Instagram URL] [Facebook URL] [TikTok URL]
Si algún dato sigue entre corchetes, usa un valor provisional verosímil y márcalo con un comentario TODO. Nunca uses "Lorem ipsum" ni nombres genéricos.

## 1. Qué es y para quién
Papelería en Colombia que vende al detal y por mayor. Unos 40 productos.
Usuarios principales: papás y mamás con la lista del colegio, estudiantes y auxiliares de oficina. Entran desde el celular, muchas veces en la calle o en el bus, con una mano y con señal inestable.
Usuario secundario: el dueño, que actualiza productos y precios tanto desde el celular como desde el computador.
Lo que el visitante hace: ver precios al día, armar su lista, enviarla por WhatsApp o por correo, o encontrar el local.
No es tienda en línea todavía: sin carrito de pago, sin cuentas de cliente, sin lista de deseos. (La arquitectura queda lista para convertirse en tienda más adelante; ver sección 9.)

Contenido que debe tener (tomado de los referentes del sector, NO su diseño): referencia (REF) en cada producto, precio con "IVA incluido", 3 a 5 características por producto, categorías, búsqueda, detalle del producto, WhatsApp, botón para volver arriba, formulario de cotización con autorización de datos, mapa con dirección, teléfonos y horario.
Errores de los referentes que NO se repiten: precios escondidos o a tres clics, WhatsApp con mensaje genérico, header gigante, textos en inglés, placeholder como etiqueta, sliders y decoración pesada, zoom bloqueado en móvil, fotos de producto con texto encima.

## 2. Identidad de marca (viene de los archivos adjuntos; respétala)
- Logo: espiral verde lima de 5 aros (un espiral de encuadernación) sobre el nombre JORGE H. RESTREPO en letra blanca, condensada, en mayúsculas.
- Colores del banner: negro texturizado, verde lima y blanco. Las cintas lima que cruzan el banner son el gesto gráfico de la marca.
- Extrae los valores exactos del logo adjunto. Valores de partida si no puedes extraerlos: lima #8DC63F, lima claro #C2E66B, verde oscuro #3D6B1C.
- Moderniza sin traicionar: conserva espiral, colores y letra condensada; elimina la sombra paralela del texto y el brillo tipo 2010.

## 3. Dirección visual: "El cuaderno argollado con separadores"
Idea: la página es un cuaderno argollado. La portada es negra (la tapa, con la textura del banner). Adentro hay hojas de papel unidas por el espiral del logo. Las 5 categorías son separadores con pestañas, como los de un archivador. El visitante no hace scroll por una grilla genérica: abre el separador de la categoría que busca.
Lo que esta página rechaza: el patrón típico de "slider + tres tarjetas de categoría + grilla", y el cliché de "fondo negro con neón brillante".

### 3.1 Tres planos de profundidad (reglas fijas, sin animación de scroll)
1. Tapa (plano de fondo): negro texturizado. Portada, banda "lista del colegio", Visítanos y footer.
2. Hoja (plano medio): papel claro con esquinas superiores de 28 px y la fila del espiral en su borde superior. Catálogo, Tu lista y formulario.
3. Capa de mano (plano frontal): barra flotante inferior, botón de WhatsApp, volver arriba, hojas inferiores (bottom sheets) y avisos.
No hay otros fondos. No hay secciones de colores aleatorios.

### 3.2 Tokens (variables CSS centralizadas)
Tapa
--cover: #0D0E0C          negro de la tapa
--cover-2: #1A1B18        grafito para superficies sobre la tapa
--cover-line: rgba(245,246,241,.12)
--on-cover: #F5F6F1       texto principal sobre negro
--on-cover-2: #A9ADA2     texto secundario sobre negro (verificar 4.5:1)
Hoja
--paper: #F5F6F1          papel (blanco con un toque verde gris, NO crema)
--paper-2: #E8EAE2        fondo de fotos de producto y campos
--paper-line: #D9DCD2
--ink: #121310            texto sobre papel
--ink-2: #4B4F46          texto secundario sobre papel
Marca
--lime: #8DC63F           (ajustar al logo) botones primarios, pestaña activa, espiral, WhatsApp
--lime-hi: #C2E66B        realces sobre negro
--green-deep: #3D6B1C     enlaces y precios destacados SOBRE PAPEL (el lima no da contraste sobre claro)
Semánticos: --error #B42318, --warning #A15C07, --ok #2F7A3A
Reglas de contraste:
- Lima siempre con texto negro (#121310) encima, nunca blanco.
- Lima como texto solo sobre negro.
- Sobre papel, el color de marca para texto es --green-deep.
Textura: un mosaico de ruido de 64x64 px (menos de 2 KB) al 5 % de opacidad como background-image de la tapa. No uses una capa fija encima de toda la página.

### 3.3 Tipografía
- Una sola fuente variable: Archivo (Google Fonts), con ejes de peso y ancho.
  - Display: ancho 68, peso 750, mayúsculas. Eco del logotipo. Solo para H1, H2 y etiquetas de pestañas.
  - Texto e interfaz: ancho 100, peso 400 y 600, en minúscula normal.
  - Precios: ancho 75, peso 700, tabular-nums. Parecen etiqueta de precio impresa.
- REF y códigos: monoespaciada del sistema (ui-monospace, SFMono-Regular, Menlo, monospace), cero bytes extra.
- Escala móvil / escritorio:
  - H1: 44/46 px / 72/72 px, tracking -0.01em.
  - H2: 32/34 px / 48/50 px.
  - H3: 20/26 px.
  - Cuerpo: 16/24 px.
  - Small: 14/20 px.
  - Micro: 12/16 px.
- Prohibido: Inter, Roboto, Open Sans, Montserrat, Oswald, Bebas Neue, serifas decorativas, texto con degradado, sombras en el texto.

### 3.4 Forma
Sistema de radios (documentado, no mezclar):
- Hojas: 28 px.
- Tarjetas e imágenes: 16 px. Contenido interno: 12 px, concéntrico.
- Campos: 14 px.
- Botones, chips, barra flotante y botones circulares: 999 px.

"Doble bisel" (contenedor exterior con borde fino + núcleo interior con su propio fondo y radio concéntrico): úsalo solo en piezas protagonistas.
- Sí: hoja de "Tu lista", formulario, marco del mapa, imagen del detalle de producto.
- No: tarjetas de la grilla (en móvil roban espacio).

Botón primario: pastilla lima con texto negro. Lleva un círculo interior negro de 32 px, al ras del borde derecho, con el ícono de flecha o el ícono de WhatsApp en lima.
- Hover en escritorio: el círculo se mueve 2 px en diagonal.
- Al presionar: scale(0.98).

Sombras: solo en la capa de mano. Valor: 0 10px 30px rgba(0,0,0,.28) sobre negro y 0 8px 24px rgba(18,19,16,.10) sobre papel.

Íconos: Phosphor Icons, peso Regular, en un sprite SVG que contenga solo los íconos usados (unos 15). Fill solo para el logo de WhatsApp.

### 3.5 Movimiento (contenido, con propósito, solo transform y opacity)
- Curva para hojas y transiciones: cubic-bezier(0.32, 0.72, 0, 1), 280 a 320 ms. Curva para detalles: cubic-bezier(0.16, 1, 0.3, 1), 180 ms.
- Interacción firma: al tocar una pestaña de la portada, esa pestaña se convierte en la pestaña activa del catálogo usando la View Transitions API nativa (document.startViewTransition). Si el navegador no la soporta, el cambio es instantáneo. Cero librerías.
- Al agregar a la lista: el contador de la barra flotante hace un pulso (scale 1 a 1.15 a 1, 200 ms), aparece un aviso "Agregado a tu lista" con el botón "Ver" y hay una vibración de 10 ms si el dispositivo la soporta.
- Las hojas inferiores suben desde abajo; los avisos entran desde abajo.
- Títulos de sección: aparecen una sola vez (opacity + 12 px) con IntersectionObserver. Nada más se anima al hacer scroll.
- PROHIBIDO: parallax, animaciones ligadas a la posición del scroll, secciones fijadas, carruseles automáticos, marquesinas, blur animado, cursores personalizados, loops infinitos (excepto el indicador de carga).
- Con prefers-reduced-motion: reduce, todo es instantáneo.

### 3.6 Fotografía
- Fotos de producto: fondo blanco liso, producto centrado ocupando ~70 % del cuadro, formato 4:5, sin textos ni sellos.
- Se muestran sobre --paper-2 con mix-blend-mode: multiply, así el blanco desaparece y el producto parece recortado sobre el papel. Sin trabajo extra de recorte.
- Mientras la foto carga, el fondo --paper-2 ya es el placeholder: no hay saltos de diseño.
- Si no hay foto: ícono de la categoría + REF en mono sobre --paper-2, con comentario TODO. Nunca fotos aleatorias que no correspondan al producto.

## 4. Estructura de la página (móvil primero, en este orden)
Márgenes laterales: 16 px en móvil, 24 px en tablet. Contenedor máximo de 1280 px en escritorio.
Toda la página lleva padding inferior de 96 px en móvil para que la capa de mano nunca tape contenido.

### 4.1 Barra superior (tapa, 56 px, no fija en móvil)
- Izquierda: logo (espiral + nombre). Usar el archivo adjunto en SVG.
- Derecha: estado real del local calculado con la hora de Colombia (America/Bogota):
  - Abierto: punto lima + "Abierto · cierra 6:00 p. m.".
  - Cerrado: punto gris + "Cerrado · abre mañana 8:00 a. m.".
  Este es el único punto de color decorativo permitido porque comunica un estado real.
- Escritorio: la navegación es una isla flotante desprendida del borde (top 16 px, pastilla grafito al 88 % con blur de 12 px):
  - Logo.
  - Enlaces en una sola línea: Catálogo, Lista del colegio, Visítanos.
  - Botón "Mi lista" con contador.

### 4.2 Portada (tapa negra, ocupa el primer pantallazo: min-height 100svh)
Composición móvil (390x844), de arriba a abajo:
1. Una cinta lima grande, como las del banner (un solo trazo SVG de pocos KB), entra desde la esquina superior derecha y baja curvándose detrás del título. Queda cortada por el borde de las pestañas, como una ilustración que cruza la junta entre dos paneles. Es estática.
2. H1 (display, mayúsculas, blanco, máx. 4 líneas en móvil): "ÚTILES, PAPEL Y OFICINA CON PRECIOS AL DÍA"
3. Subtexto (--on-cover-2, máx. 2 líneas): "Revisa precios, arma tu lista y envíala por WhatsApp. Nosotros te la alistamos."
4. Botón primario: "Ver catálogo" (pastilla lima con círculo interior y flecha hacia abajo).
5. Mitad inferior de la pantalla, en la zona del pulgar: los 5 separadores apilados como pestañas de archivador vistas de canto.
   - Cada uno es una banda de 60 px de alto con:
     - La pestaña en una posición horizontal distinta (escalonada, como en un archivador real).
     - El nombre de la categoría en display.
     - El número de productos.
     - Una miniatura recortada de un producto de esa categoría (con carga diferida, menos de 6 KB).
   - Colores de las bandas, todos de la marca:
     - Escritura: papel.
     - Cuadernos y papel: lima.
     - Oficina y archivo: lima claro.
     - Arte y manualidades: grafito con texto blanco.
     - Escolar: verde oscuro con texto blanco.
   - Tocar una banda abre el catálogo filtrado (con la transición de la sección 3.5).
Escritorio:
- Izquierda: título, subtexto y botón.
- Derecha: los 5 separadores en abanico, como hojas con pestañas que asoman en distintas alturas. Se solapan entre sí: superposición estática, sin rotación ni movimiento.
El H1 es el elemento de mayor tamaño (LCP): texto, no imagen, para que aparezca casi al instante.

### 4.3 Hoja del catálogo (papel; id="catalogo")
- Borde superior: la fila del espiral del logo repetida como un mosaico SVG pequeño, como si la hoja estuviera argollada.
- Encabezado:
  - H2 "Catálogo".
  - Línea de confianza: "Precios actualizados el [fecha del último cambio en el admin]".
  - Tres datos cortos con ícono: "IVA incluido", "Detal y por mayor", "Pedidos por WhatsApp" (TODO: confirmar con el negocio).
- Pestañas fijas (sticky) bajo el borde superior de la pantalla:
  - Chips con scroll horizontal: Todos, Escritura, Cuadernos y papel, Oficina y archivo, Arte y manualidades, Escolar.
  - Activa: fondo lima y texto negro. Inactivas: borde --paper-line y texto --ink-2.
  - En escritorio las pestañas son verticales y sobresalen del borde izquierdo de la hoja, como separadores de verdad.
- Buscador:
  - Etiqueta visible "Buscar producto o referencia", type="search", enterkeyhint="search".
  - Busca por nombre, REF y categoría, sin importar tildes ni mayúsculas.
- Ordenar: select nativo (abre el selector del sistema en móvil) con Destacados, Menor precio, Mayor precio, Nombre A-Z.
- Los filtros se reflejan en la URL (?cat=escritura&q=resma) para poder compartirlos.
- Grilla:
  - 2 columnas en móvil (gap 12 px), 3 desde 768 px, 3 en escritorio con la columna de "Tu lista" a la derecha.
  - Muestra 12 productos y luego el botón "Ver más productos". Con un filtro activo muestra todo el resultado.
- Tarjeta de producto (sin borde ni sombra; la agrupa el espacio):
  1. Imagen 4:5 sobre --paper-2, radio 16 px.
  2. Abajo a la derecha, dentro de la imagen: botón circular lima de 44 px con ícono "+" (aria-label "Agregar [nombre] a mi lista"). Agregado: fondo negro, check lima y contador si hay más de uno. Es un control, no una etiqueta decorativa.
  3. REF en mono 12 px, --ink-2.
  4. Nombre 15 px / 600, máx. 2 líneas.
  5. Precio con estilo de etiqueta (Archivo ancho 75, 20 px, tabular) + "IVA incl." 12 px.
  6. Etiqueta opcional arriba del nombre, fuera de la imagen: "Nuevo" o "Más vendido" en --green-deep 12 px.
  - Agotado: imagen al 45 %, "Agotado" en --warning en lugar del precio destacado, botón "+" reemplazado por un ícono de WhatsApp que pregunta disponibilidad.
  - Tocar la imagen o el nombre abre el detalle.
- Sin resultados:
  - Texto: "No encontramos "[término]". Escríbenos y te decimos si lo tenemos."
  - Botón "Consultar por WhatsApp" con el término en el mensaje.
  - Botón "Limpiar filtros".
- Carga: skeletons con la forma exacta de la tarjeta, sobre --paper-2.

### 4.4 Detalle de producto (hoja inferior en móvil, modal de 920 px en escritorio)
- Usa el elemento nativo <dialog>.
- Móvil: sube desde abajo hasta el 92 % de la altura, con agarradera arriba. Se cierra deslizando hacia abajo, con la X o con el gesto atrás del sistema (history.pushState). La URL cambia a #producto/CUA-204 para poder compartirla.
- Contenido, en orden:
  1. Imagen grande 4:5 en doble bisel.
  2. Categoría (enlace que filtra).
  3. Nombre (H3 28 px).
  4. REF en mono.
  5. Precio grande + "IVA incluido".
  6. Descripción de 2-3 líneas.
  7. Características en lista con check (3 a 5).
  8. Cantidad (- 1 +, botones de 44 px, entre 1 y 999).
- Botones en una barra fija al fondo de la hoja, en la zona del pulgar:
  - Primario: "Agregar a mi lista".
  - Secundario con ícono: "Consultar por WhatsApp".
- Arriba a la derecha: "Compartir" (Web Share API; si no existe, copia el enlace y avisa "Enlace copiado").
- Abajo: anterior / siguiente para recorrer el filtro actual (también con swipe horizontal en la imagen).
- Pie: "Precio actualizado el [fecha]".
- Foco atrapado dentro mientras está abierto; al cerrar, el foco vuelve a la tarjeta de origen.

### 4.5 Banda "Lista del colegio" (tapa; id="lista-colegio")
- Fondo negro con una segunda cinta lima cruzando en diagonal (estática).
- Etiqueta pequeña: "Temporada escolar". Es uno de máximo dos eyebrows en toda la página.
- H2: "¿TIENES LA LISTA DEL COLEGIO?"
- Texto: "Tómale una foto y te la cotizamos completa."
- Botón primario:
  - Móvil: "Tomar foto de la lista". Usa input type="file" accept="image/*,application/pdf", que abre cámara o galería.
  - Escritorio: "Subir la lista".
- Al elegir el archivo: se muestra la miniatura, la sección Tu lista queda con el tipo "Lista escolar" y la página baja al formulario con el adjunto ya cargado.

### 4.6 Tu lista + formulario (hoja de papel; id="tu-lista")
Tu lista (doble bisel, estilo libreta argollada):
- Fila del espiral arriba y renglones muy suaves de fondo.
- Título "Tu lista" con número de productos.
- Filas: miniatura 48 px, nombre, REF, cantidad (- n +), subtotal, botón quitar (44 px).
- "Total estimado" en estilo etiqueta de precio + nota: "Valor de referencia. El precio final se confirma al responderte."
- Botón primario: "Enviar por WhatsApp" (arma el mensaje de la sección 5).
- Enlace secundario: "Prefiero que me escriban por correo" (baja al formulario).
- Vacía: "Tu lista está vacía." + "Agrega productos desde el catálogo." + botón "Ver catálogo".
- Se guarda en localStorage y sobrevive a recargas y a quedarse sin señal.
- En móvil también se abre como hoja inferior desde la barra flotante. En escritorio es una columna fija (sticky) a la derecha del catálogo.

Formulario: H2 "¿PREFIERES QUE TE ESCRIBAMOS?" + "Déjanos tus datos y te enviamos la cotización por correo."
Reglas generales:
- Etiqueta SIEMPRE encima del campo. Error debajo, en --error con ícono, anunciado con aria-live. Nunca placeholder como etiqueta.
- Campos de 52 px de alto en móvil, texto de 16 px (evita el zoom automático de iOS).
- Usa autocomplete e inputmode correctos en cada campo.
Campos, en orden:
1. Nombre completo* (autocomplete="name")
2. Celular / WhatsApp* (prefijo +57 fijo visible, inputmode="tel", 10 dígitos que empiezan por 3)
3. Correo electrónico* (type="email", autocomplete="email")
4. ¿Para quién es? (control segmentado, opcional): Persona / Empresa / Colegio. Si elige Empresa o Colegio, aparece "Nombre de la empresa o colegio".
5. Tipo de solicitud* (radio): Productos de mi lista / Lista escolar / Pedido por mayor
6. Productos: se llena solo con Tu lista. Si la lista está vacía, aparece un área de texto "¿Qué necesitas?".
7. Adjuntar archivo (opcional): imagen o PDF, máximo 5 MB, con nombre, peso y botón quitar. Las fotos se comprimen en el navegador a máximo 1600 px antes de enviarse (canvas), para que suban rápido con mala señal.
8. Mensaje (opcional, máximo 500 caracteres, con contador)
9. ¿Cómo prefieres que te contactemos?* (radio): WhatsApp / Llamada / Correo
10. Casilla obligatoria: "Autorizo el tratamiento de mis datos personales según la Política de tratamiento de datos (Ley 1581 de 2012)." con enlace a /politica-de-datos
11. Campo trampa oculto (honeypot) y bloqueo de doble envío
Botón: "Enviar solicitud" (ancho completo en móvil).
Estados:
- Enviando: "Enviando..." con indicador dentro del botón; los campos quedan bloqueados.
- Éxito: el formulario se reemplaza por "Recibimos tu solicitud, [nombre]." + "Te escribiremos a [correo] o al [celular]." + botón "Hacer otra cotización".
- Error: "No pudimos enviar tu solicitud. Revisa tu señal e inténtalo de nuevo, o envíala por WhatsApp." con ambos botones. No se borra nada.
- Sin conexión (navigator.onLine o fallo de red): "Estás sin señal. Guardamos tu solicitud en este celular; puedes reintentar cuando vuelva la conexión o enviarla ya por WhatsApp."
- El borrador del formulario se guarda solo en localStorage.
Envío en el prototipo: simula 1,2 s y responde éxito (y error si el correo contiene "error", para poder probarlo). La lógica va en el caso de uso submitQuote (sección 9).

### 4.7 Visítanos (tapa; id="visitanos")
- H2 "VISÍTANOS" + el mismo estado en vivo de la barra superior.
- Dirección, horario en lista, botones grandes "Cómo llegar" (abre https://www.google.com/maps/dir/?api=1&destination=[DIRECCIÓN codificada], que en el celular abre la app de mapas) y "Llamar" (tel:).
- Mapa en doble bisel con fachada liviana. NO carga Google Maps al abrir la página (pesa más de 1 MB). Muestra una tarjeta grafito con la dirección y un botón "Ver mapa aquí". Al tocarlo se inserta el iframe https://maps.google.com/maps?q=[DIRECCIÓN codificada]&z=16&output=embed con title="Mapa de ubicación de Jorge H. Restrepo". Alto: 360 px en móvil, 480 px en escritorio.

### 4.8 Footer (tapa)
- Logo y una línea: "Papelería en [CIUDAD]."
- Categorías (cada una aplica el filtro), contacto (dirección, teléfono, WhatsApp, correo), redes (íconos con aria-label), "Política de tratamiento de datos" y "Términos y condiciones".
- "© [año actual] Jorge H. Restrepo. Todos los derechos reservados."
- Sin enlace visible al administrador.

### 4.9 Capa de mano (siempre accesible con el pulgar)
- Barra flotante inferior (solo móvil y tablet):
  - Pastilla grafito al 88 % con blur de 12 px; fondo sólido si hay prefers-reduced-transparency o ahorro de datos.
  - Separada 12 px de los bordes y respeta env(safe-area-inset-bottom).
  - Cuatro botones de 48 px con ícono + etiqueta corta: Catálogo, Buscar (baja al catálogo y abre el teclado en el buscador), Lista (con contador lima), Visítanos.
  - Se oculta mientras un campo de texto tiene el foco (para no estorbar con el teclado abierto) y mientras hay una hoja o un modal abierto.
- Botón de WhatsApp:
  - Círculo de 56 px, fondo lima, logo de WhatsApp (Phosphor WhatsappLogo Fill) en negro de 28 px.
  - Al lado derecho de la barra flotante, alineado con ella. En escritorio: abajo a la derecha, a 24 px.
  - Sombra de la capa de mano. aria-label y tooltip en escritorio: "Escríbenos por WhatsApp".
  - Abre en pestaña nueva con rel="noopener" y el mensaje general de la sección 5.
- Volver arriba:
  - Círculo grafito de 44 px, borde --cover-line, flecha hacia arriba en blanco, 12 px encima del botón de WhatsApp.
  - Aparece (fade 180 ms) solo cuando la portada sale de pantalla: IntersectionObserver, nunca un listener de scroll.
  - Lleva arriba con scroll suave (instantáneo con reduced motion) y devuelve el foco al inicio. aria-label "Volver arriba".
- Avisos (toasts): aparecen encima de la barra flotante, 3 s, con acción opcional ("Ver", "Deshacer" al quitar de la lista).

## 5. Mensajes de WhatsApp
Siempre https://wa.me/[WHATSAPP]?text= + encodeURIComponent(mensaje). Todos dicen que la persona viene de la página.
- General: "Hola, vengo de la página web de Jorge H. Restrepo y quiero más información."
- Producto: "Hola, vengo de la página web de Jorge H. Restrepo. Me interesa: [nombre] (REF [REF]), precio publicado $ [precio]. ¿Está disponible?"
- Agotado: "Hola, vengo de la página web de Jorge H. Restrepo. Vi que [nombre] (REF [REF]) aparece agotado. ¿Cuándo vuelve a llegar?"
- Búsqueda sin resultados: "Hola, vengo de la página web de Jorge H. Restrepo. Busqué "[término]" y no lo encontré. ¿Lo tienen?"
- Tu lista:
  Hola, vengo de la página web de Jorge H. Restrepo y quiero cotizar esta lista:
  - 2 x Resma papel bond carta 75 g x500 (CUA-204)
  - 1 x Cosedora metálica 20 hojas (OFI-301)
  Total estimado: $ 74.900
  Mi nombre es:

## 6. Datos de ejemplo: 40 productos (muestra; precios en COP con IVA incluido)
Modelo: { id, ref, nombre, categoria, precio (entero), descripcion, caracteristicas (3 a 5), imagen, etiqueta ("Nuevo" | "Más vendido" | null), disponible, visible, actualizado (fecha ISO) }
Para cada producto escribe una descripción de 1 a 2 frases concretas y 3 a 5 características verificables (medidas, cantidad, material). Sin adjetivos de marketing.

REF     | Producto                                      | Categoría           | Precio | Etiqueta    | Estado
ESC-101 | Bolígrafo tinta gel 0,7 mm negro              | Escritura           | 3.900  |             |
ESC-102 | Bolígrafos punta fina azul caja x12           | Escritura           | 14.500 | Más vendido |
ESC-103 | Lápiz negro N.º 2 caja x12                    | Escritura           | 9.800  |             |
ESC-104 | Portaminas 0,5 mm con borrador                | Escritura           | 6.700  |             |
ESC-105 | Resaltadores tono pastel x6                   | Escritura           | 16.900 | Nuevo       |
ESC-106 | Marcador permanente punta biselada negro      | Escritura           | 4.200  |             |
ESC-107 | Marcadores borrables para tablero x4          | Escritura           | 18.400 |             |
ESC-108 | Corrector en cinta 5 mm x 6 m                 | Escritura           | 5.600  |             |
CUA-201 | Cuaderno argollado 100 hojas cuadriculado     | Cuadernos y papel   | 8.900  | Más vendido |
CUA-202 | Cuaderno cosido 100 hojas rayado              | Cuadernos y papel   | 5.400  |             |
CUA-203 | Libreta tapa dura A5 punteada 96 hojas        | Cuadernos y papel   | 24.900 | Nuevo       |
CUA-204 | Resma papel bond carta 75 g x500              | Cuadernos y papel   | 23.500 | Más vendido |
CUA-205 | Block iris carta 80 hojas colores             | Cuadernos y papel   | 7.800  |             |
CUA-206 | Notas adhesivas 76 x 76 mm x5 colores         | Cuadernos y papel   | 11.200 |             |
CUA-207 | Cartulina blanca pliego x10                   | Cuadernos y papel   | 12.600 |             |
CUA-208 | Papel kraft rollo 1 m x 10 m                  | Cuadernos y papel   | 19.900 |             |
OFI-301 | Cosedora metálica 20 hojas                    | Oficina y archivo   | 27.900 |             |
OFI-302 | Ganchos para cosedora 26/6 x5000              | Oficina y archivo   | 6.300  |             |
OFI-303 | Perforadora 2 huecos 30 hojas                 | Oficina y archivo   | 32.400 |             |
OFI-304 | Carpeta legajadora tamaño oficio x10          | Oficina y archivo   | 14.900 |             |
OFI-305 | Archivador AZ tamaño oficio                   | Oficina y archivo   | 15.800 |             |
OFI-306 | Clips metálicos N.º 1 caja x100               | Oficina y archivo   | 2.900  |             |
OFI-307 | Calculadora de escritorio 12 dígitos          | Oficina y archivo   | 38.500 |             |
OFI-308 | Sobres manila carta x25                       | Oficina y archivo   | 10.400 |             |
ART-401 | Colores triangulares x24                      | Arte y manualidades | 21.900 |             |
ART-402 | Témperas x6 frascos de 30 ml                  | Arte y manualidades | 12.800 |             |
ART-403 | Pinceles planos set x6                        | Arte y manualidades | 9.900  |             |
ART-404 | Plastilina x12 barras                         | Arte y manualidades | 6.900  |             |
ART-405 | Block de dibujo 1/8 de pliego 20 hojas 150 g  | Arte y manualidades | 11.500 |             |
ART-406 | Pegante en barra 40 g                         | Arte y manualidades | 5.200  |             |
ART-407 | Silicona líquida 250 ml                       | Arte y manualidades | 8.600  |             |
ART-408 | Foamy escarchado carta x10 colores            | Arte y manualidades | 13.400 | Nuevo       |
COL-501 | Cartuchera doble cierre                       | Escolar             | 18.900 |             |
COL-502 | Regla plástica 30 cm                          | Escolar             | 1.900  |             |
COL-503 | Tijeras punta roma 5"                         | Escolar             | 4.700  |             |
COL-504 | Borrador de nata x2                           | Escolar             | 1.800  |             |
COL-505 | Sacapuntas metálico doble                     | Escolar             | 2.400  |             |
COL-506 | Kit geométrico de 4 piezas                    | Escolar             | 7.300  |             |
COL-507 | Morral escolar 20 L                           | Escolar             | 89.900 |             |
COL-508 | Lonchera térmica                              | Escolar             | 42.000 |             | Agotado

Orden "Destacados": primero los que tienen etiqueta, luego por categoría y REF.

## 7. Panel de administrador (/admin): celular y computador con el mismo peso
Propósito único: crear, editar, ocultar y eliminar productos, y actualizar precios y descripciones. Nada más: sin dashboards, gráficas, pedidos, usuarios ni configuración.
Modo "operar": misma marca pero más sobrio y denso.
- Barra superior negra con el logo.
- Contenido sobre papel.
- Botones primarios lima.
- Sin cintas, sin texturas, sin animaciones salvo las de retroalimentación.

### 7.1 Ingreso (/admin/login)
- Tarjeta centrada en doble bisel: logo, H1 "Panel de administración", Correo, Contraseña (con mostrar / ocultar), botón "Ingresar".
- Error: "Correo o contraseña incorrectos."
- En el prototipo acepta cualquier dato no vacío. Comentario en el código: en producción la autenticación va en el servidor (Supabase Auth); nunca guardar contraseñas en el frontend.

### 7.2 Productos (/admin)
- Encabezado:
  - Título "Productos".
  - Resumen calculado en una línea: total, visibles, ocultos y agotados.
  - Enlaces "Ver sitio" y "Cerrar sesión".
- Herramientas: buscador (nombre o REF), filtro de categoría, filtro de estado (Todos, Visibles, Ocultos, Agotados) y botón "Nuevo producto".
  - En móvil, "Nuevo producto" es un botón lima flotante abajo a la derecha.
- Celular: lista de tarjetas compactas (miniatura 56 px, nombre, REF, precio, switch Visible, botón Editar).
  - Tocar el precio lo vuelve un campo con teclado numérico (inputmode="numeric") y botones Guardar / Cancelar de 44 px.
- Computador: tabla con encabezado fijo, ordenable por nombre, precio y fecha.
  - Columnas: Miniatura | Producto (nombre + REF) | Categoría | Precio (a la derecha) | Visible (switch) | Disponibilidad | Actualizado ("hace 2 días") | Acciones (Editar + menú con Ocultar o Mostrar y Eliminar).
  - Clic en el precio para editarlo en la fila: Enter guarda, Esc cancela, "Guardado" durante 1,5 s.
- Estados vacíos: "Aún no hay productos" con "Nuevo producto"; sin resultados, "Limpiar filtros".
- Sin conexión: aviso fijo "Sin conexión. Los cambios no se pueden guardar hasta que vuelva la señal." Los botones de guardar quedan deshabilitados.

### 7.3 Crear y editar (pantalla completa en celular; panel lateral de 560 px en computador)
- Información: Nombre* (3 a 80), Referencia REF* (mayúsculas automáticas, única; error "Esta referencia ya existe."), Categoría* (select).
- Precio: Precio en pesos* (solo números enteros mayores que 0, teclado numérico). Vista previa en vivo: "Se verá así: $ 23.500 IVA incluido".
- Contenido: Descripción (máximo 280, con contador) y Características (una por línea, máximo 5, con vista previa en lista).
- Imagen:
  - "Tomar foto" o "Elegir archivo" (JPG, PNG o WebP).
  - Se comprime en el navegador a 1200 px de lado mayor en WebP antes de subir.
  - Vista previa 4:5 sobre --paper-2 con el mismo efecto multiply de la tienda: el dueño ve exactamente cómo quedará.
  - Ayuda: "Toma la foto sobre fondo blanco y sin texto encima."
- Visibilidad: switch "Visible en el catálogo", switch "Disponible" (apagado = Agotado), select Etiqueta (Ninguna, Nuevo, Más vendido).
- Pie fijo: "Cancelar" y "Guardar cambios" (deshabilitado sin cambios o con errores).
- Cambios sin guardar al cerrar: "Tienes cambios sin guardar. ¿Quieres descartarlos?"
- Al guardar: aviso "Producto actualizado" o "Producto creado", y la fila se resalta 1 s.

### 7.4 Eliminar
- Diálogo: "¿Eliminar este producto?"
- Texto: "Se eliminará "[nombre]" (REF [REF]) del catálogo. Esta acción no se puede deshacer. Si solo quieres retirarlo por un tiempo, ocúltalo."
- Botones: "Ocultar en su lugar", "Cancelar" y "Eliminar" (fondo --error, texto blanco). Foco inicial en "Cancelar".

## 8. Rendimiento con mala señal (requisito, no sugerencia)
Presupuesto en móvil, primera visita, medido con Lighthouse en "Slow 4G":
- HTML + CSS + JS + fuente de la portada: 250 KB comprimidos o menos.
- JavaScript de la página pública: 50 KB comprimidos o menos.
- LCP < 2,5 s (el LCP es el H1, que es texto). CLS < 0,05. INP < 200 ms.
Técnicas obligatorias:
- Los 40 productos llegan pre-renderizados en el HTML, junto con su JSON-LD. El catálogo se ve y se lee aunque el JavaScript no haya cargado; el JS solo agrega filtros, lista y hojas.
- CSS crítico en línea. Sin jQuery, sin librerías de animación, sin carruseles de terceros, sin frameworks de UI pesados.
- Fuente:
  - Un solo archivo variable WOFF2, subconjunto latino, precargado, con font-display: swap.
  - Respaldo con size-adjust para que no salte el texto al cambiar de fuente.
- Imágenes:
  - AVIF/WebP con srcset de 320/480/640 px, sizes correctos, width y height declarados.
  - loading="lazy" y decoding="async" fuera del primer pantallazo.
  - Calidad ~60. Menos de 25 KB por foto de producto.
- Mapa con fachada (sección 4.7): nada de Google hasta que la persona lo pida.
- Modo ahorro de datos (navigator.connection.saveData o prefers-reduced-data):
  - Fotos en la variante más pequeña.
  - Sin la animación de los títulos.
  - Sin la textura de la tapa.
- Producción (dejarlo preparado y comentado en el prototipo): service worker con caché de la página, la fuente, los datos del catálogo y las fotos ya vistas (stale-while-revalidate). Sin señal, la página abre con el último catálogo y el aviso "Sin conexión. Precios guardados del [fecha]." Los botones de WhatsApp siguen funcionando.
- Si una imagen falla: ícono de categoría + REF. Nunca un ícono de imagen rota.

## 9. Arquitectura del código (base para crecer a tienda en línea)
Organiza el prototipo así para que pase a producción sin reescribirse:
src/
  core/                     sin dependencias de framework
    domain/                 Product (reglas: precio entero > 0, REF única y en mayúsculas, máx. 5 características), QuoteList, formatCOP
    application/            casos de uso: listProducts, getProduct, createProduct, updateProduct, updatePrice, setVisibility, deleteProduct, submitQuote, buildWhatsAppMessage, getStoreStatus
    ports/                  ProductRepository, ImageStorage, QuoteMailer
  adapters/
    local/                  implementación con localStorage (la del prototipo)
    supabase/               (producción, vacía con TODO) ProductRepository e ImageStorage
    resend/                 (producción, vacía con TODO) QuoteMailer: envía la solicitud al correo del negocio y una confirmación al cliente
  ui/
    components/             Header, Cover, DividerTabs, CatalogSheet, ProductCard, ProductSheet, SchoolListBand, QuoteList, QuoteForm, LocationMap, Footer, BottomDock, WhatsAppButton, BackToTop, Toast
    admin/                  AdminLogin, AdminProducts, ProductEditor, ConfirmDialog
  pages/                    /, /admin/login, /admin, /politica-de-datos
Reglas:
- La interfaz solo habla con los casos de uso; nunca toca localStorage ni APIs directamente.
- Lo que el admin cambia se ve en la página pública (misma fuente de datos).
- Cada cambio actualiza "actualizado", que alimenta "Precios actualizados el ...".

## 10. Calidad no negociable
- Accesibilidad:
  - WCAG 2.2 AA: contraste 4.5:1 en texto y 3:1 en íconos y bordes de controles.
  - Foco visible: anillo de 2 px lima sobre negro y verde oscuro sobre papel, con offset de 2 px.
  - Objetivos táctiles de mínimo 44 px (48 px en la barra flotante).
  - Todo operable con teclado. Modales y hojas con foco atrapado.
  - lang="es-CO", alt en todas las imágenes.
  - Viewport sin user-scalable=no, con viewport-fit=cover.
- SEO:
  - Un solo H1.
  - title "Jorge H. Restrepo | Papelería en [CIUDAD]: precios y cotizaciones".
  - meta description de ~150 caracteres.
  - Open Graph con imagen 1200x630 en la identidad de marca.
  - JSON-LD de Store (dirección, coordenadas, horario, teléfono) e ItemList de productos con offers en COP.
- Formato:
  - Precios con Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }), que produce "$ 23.500".
  - Fechas en español.
- Textos:
  - Frases cortas y concretas.
  - Prohibido: "eleva", "potencia", "experiencia única", "soluciones integrales", la raya larga (—), emojis, signos de exclamación en títulos, textos en inglés.
- Una sola etiqueta por intención en toda la página:
  - "Ver catálogo", "Agregar a mi lista", "Enviar por WhatsApp", "Consultar por WhatsApp", "Enviar solicitud", "Tomar foto de la lista", "Cómo llegar", "Llamar".
  - Ningún botón se parte en dos líneas.

## 11. Entregables en la herramienta de diseño
1. Página pública en móvil 390 px completa (protagonista), más tablet 768 px y escritorio 1440 px.
2. Detalle de producto (hoja inferior en móvil y modal en escritorio).
3. Tu lista como hoja inferior en móvil y como columna fija en escritorio.
4. Estados: búsqueda sin resultados, producto agotado, lista vacía y con 3 productos, formulario con errores / enviando / éxito / sin conexión, mapa antes y después de cargar, local abierto y cerrado.
5. Admin en celular y computador: ingreso, lista, edición rápida de precio, editor completo, eliminar, sin conexión.
6. Prototipo interactivo funcionando de punta a punta: pestañas con transición, filtros, búsqueda, orden, ver más, detalle, agregar a la lista, mensajes de WhatsApp correctos, volver arriba, barra flotante, formulario con validación y CRUD del admin reflejado en la página pública.

## 12. Revisión final antes de entregar
- Se diseñó primero en 390 px y en esa medida el primer pantallazo muestra título, botón y los 5 separadores sin hacer scroll.
- Solo existen los tres planos (tapa, hoja, capa de mano). Colores solo de la marca + semánticos.
- Lima nunca lleva texto blanco, ni se usa como texto sobre papel.
- Ninguna animación depende del scroll. Todo funciona con reduced motion.
- Presupuesto de la sección 8 cumplido. El mapa no carga solo. El catálogo se ve sin JavaScript.
- Todos los enlaces de WhatsApp dicen "vengo de la página web" y, cuando aplica, nombre y REF.
- Etiquetas de formulario encima de cada campo. Campos de 16 px o más en móvil.
- La barra flotante, WhatsApp y volver arriba nunca tapan contenido ni se superponen.
- Cero rayas largas, cero emojis, cero lorem ipsum, cero inglés. Precios con formato $ 23.500.
- Máximo 2 eyebrows en la página. Ninguna sección repite el layout de otra.
- Lo que cambia el admin se ve en la página pública.

=== FIN DEL PROMPT ===
```

---

## Iteraciones sugeridas después del primer resultado

Pega estas en el mismo hilo de la herramienta de diseño, una a la vez, según lo que veas:

- **Si se ve plano o genérico:** "Revisa la sección 12 punto por punto. Luego refuerza la idea del cuaderno argollado: espiral en el borde de las hojas, separadores escalonados en la portada y precios con estilo de etiqueta. Muéstrame qué cambiaste."
- **Si se ve recargado:** "Quita todo lo que no ayude a encontrar un producto, ver su precio o enviar la lista. Conserva la tapa negra, el espiral y los separadores."
- **Si los colores no coinciden con el logo:** "Toma los valores exactos de verde del logo adjunto y recalcula los tokens de la sección 3.2 manteniendo las reglas de contraste."
- **Para pasar a código:** usa el paso a código con la sección 9 como estructura base.

## Stack recomendado para producción (por qué)

- **Astro + TypeScript con islas de Preact.** La página pública sale como HTML ya armado y solo carga JavaScript donde hay interacción (filtros, lista, formulario, admin). Es la opción más liviana para celulares con mala señal.
- **Supabase** (Postgres + Auth + Storage) para productos, usuario administrador y fotos.
- **Resend** para el correo de cotizaciones.
- **Vercel** con caché en CDN. Al guardar en el admin, la página se regenera.
- **Clean architecture:** `core/` no depende de Astro. El día que se convierta en tienda en línea, se agregan al dominio `Order` y `Cart` (que reutiliza `QuoteList`) y un puerto de pagos (por ejemplo, Wompi o Mercado Pago) sin tocar lo que ya funciona. Si algún día cambian a Next.js, `core/` se mueve tal cual.
