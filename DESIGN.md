---
name: Tienda Jorge H. Restrepo
description: Tienda en línea clara y ordenada de fotocopiadoras, impresoras y suministros en Medellín; superficies estilo Apple, tipografía medida en Amazon y el verde de acción del cliente.
colors:
  lime: "#96d63e"
  lime-hover: "#a4dd56"
  lime-pressed: "#8ccc35"
  lime-pale: "#f1f9e6"
  lime-line: "#cfe8a8"
  green: "#3a7d14"
  red: "#cc0c39"
  save: "#1a7f37"
  save-bg: "#e8f6ec"
  cond-new: "#2f6a12"
  cond-new-bg: "#eef7e3"
  cond-like-new: "#0a5aa8"
  cond-like-new-bg: "#eaf2fc"
  cond-used: "#7a4a12"
  cond-used-bg: "#fbf1e4"
  ink: "#1d1d1f"
  ink-2: "#424245"
  ink-3: "#6e6e73"
  page: "#f5f5f7"
  card: "#ffffff"
  tile: "#f5f5f7"
  soft: "#f5f5f7"
  line: "#e8e8ed"
  line-2: "#d2d2d7"
  line-strong: "#86868b"
  header-bg: "rgb(255 255 255 / 86%)"
  scrim: "rgb(29 29 31 / 40%)"
typography:
  display:
    fontFamily: "Roboto, Arial, Helvetica Neue, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: "32px"
  headline:
    fontFamily: "Roboto, Arial, Helvetica Neue, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: "32px"
  product-title:
    fontFamily: "Roboto, Arial, Helvetica Neue, sans-serif"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: "32px"
  title:
    fontFamily: "Roboto, Arial, Helvetica Neue, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: "24px"
  subtitle:
    fontFamily: "Roboto, Arial, Helvetica Neue, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: "24px"
  card-title:
    fontFamily: "Roboto, Arial, Helvetica Neue, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
  body:
    fontFamily: "Roboto, Arial, Helvetica Neue, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  control:
    fontFamily: "Roboto, Arial, Helvetica Neue, sans-serif"
    fontSize: "14px"
    fontWeight: 500
  label:
    fontFamily: "Roboto, Arial, Helvetica Neue, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "16px"
  price:
    fontFamily: "Inter, Arial, Helvetica Neue, sans-serif"
    fontSize: "28px"
    fontWeight: 500
    lineHeight: 1
    fontFeature: "tnum"
rounded:
  badge: "6px"
  control: "10px"
  tile: "12px"
  card: "18px"
  panel: "18px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "6px"
  "3": "8px"
  "4": "10px"
  "5": "12px"
  "6": "16px"
  "7": "24px"
  "8": "32px"
components:
  button-primary:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.lime-hover}"
  button-primary-active:
    backgroundColor: "{colors.lime-pressed}"
  button-outline:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "44px"
  button-outline-hover:
    backgroundColor: "{colors.soft}"
  button-lg:
    height: "50px"
  button-sm:
    typography: "{typography.control}"
    padding: "0 14px"
    height: "44px"
  button-card:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.pill}"
    padding: "0 10px"
    height: "44px"
  search:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "46px"
  header-link:
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "48px"
  header-link-offers:
    backgroundColor: "{colors.lime-pale}"
    textColor: "{colors.green}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "44px"
  count-bubble:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 6px"
    height: "20px"
  icon-button:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    size: "44px"
  menu-drawer:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    width: "min(340px, 86vw)"
  menu-drawer-link:
    textColor: "{colors.ink}"
    padding: "0 16px"
    height: "48px"
  chip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  chip-current:
    backgroundColor: "{colors.lime-pale}"
    textColor: "{colors.ink}"
  filter-sidebar:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.panel}"
    padding: "4px 18px"
    width: "260px"
  filter-option:
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    height: "44px"
  filter-count:
    textColor: "{colors.ink-3}"
    typography: "{typography.label}"
  active-filter:
    backgroundColor: "{colors.lime-pale}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 4px 0 12px"
    height: "36px"
  sort-select:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 36px 0 14px"
    height: "44px"
  filter-sheet:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  filter-sheet-apply:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "48px"
  filter-sheet-clear:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "48px"
  badge-nuevo:
    backgroundColor: "{colors.cond-new-bg}"
    textColor: "{colors.cond-new}"
    typography: "{typography.label}"
    rounded: "{rounded.badge}"
    padding: "2px 8px"
  badge-como-nuevo:
    backgroundColor: "{colors.cond-like-new-bg}"
    textColor: "{colors.cond-like-new}"
    typography: "{typography.label}"
    rounded: "{rounded.badge}"
    padding: "2px 8px"
  badge-segunda-mano:
    backgroundColor: "{colors.cond-used-bg}"
    textColor: "{colors.cond-used}"
    typography: "{typography.label}"
    rounded: "{rounded.badge}"
    padding: "2px 8px"
  badge-descuento:
    backgroundColor: "{colors.red}"
    textColor: "{colors.card}"
    typography: "{typography.label}"
    rounded: "{rounded.badge}"
    padding: "2px 8px"
  badge-financiamiento:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    rounded: "{rounded.badge}"
    padding: "2px 8px"
  badge-destacado:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.badge}"
    padding: "2px 8px"
  badge-agotado:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.badge}"
    padding: "2px 8px"
  price-save:
    backgroundColor: "{colors.save-bg}"
    textColor: "{colors.save}"
    rounded: "{rounded.badge}"
    padding: "1px 6px"
  product-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "8px 8px 12px"
  product-tile:
    backgroundColor: "{colors.tile}"
    rounded: "{rounded.tile}"
  rail-arrow:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "44px"
  category-circle:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.pill}"
    size: "96px"
  condition-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.card}"
    padding: "10px"
  panel:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.panel}"
    padding: "16px"
  pdp-main:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.panel}"
    padding: "12px"
  gallery-thumb:
    backgroundColor: "{colors.tile}"
    rounded: "{rounded.control}"
    size: "56px"
  variant:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 10px"
  variant-current:
    backgroundColor: "{colors.lime-pale}"
  buybox:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.panel}"
    padding: "22px"
  info-box:
    backgroundColor: "{colors.soft}"
    rounded: "{rounded.tile}"
    padding: "12px 14px"
  stepper:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "44px"
  buy-bar:
    backgroundColor: "{colors.header-bg}"
    padding: "10px 16px"
  cart-item:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.card}"
    padding: "12px"
  cart-summary:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.panel}"
    padding: "16px"
  unit-pill:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 10px"
    height: "24px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "48px"
  input-prefix:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.control}"
    padding: "0 12px"
  quote-sent-mark:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "48px"
  map:
    backgroundColor: "{colors.tile}"
    rounded: "{rounded.tile}"
    padding: "12px"
  toast:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.tile}"
    padding: "6px 6px 6px 16px"
    height: "50px"
  toast-action:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "44px"
  fab-whatsapp:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "56px"
  fab-whatsapp-tip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.pill}"
    padding: "7px 11px"
  back-to-top:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "44px"
---

# Design System: Tienda Jorge H. Restrepo

Fuente de verdad: **el código de la aplicación**. Los tokens viven en `src/shared/ui/tokens.css` y los componentes en `src/shared/ui/*`, `src/modules/catalog/presentation/*`, `src/modules/ordering/presentation/*`, `src/modules/quotes/presentation/*`, `src/modules/identity/presentation/*` (ingreso al panel) y `src/app/(store)/**`. La tienda pública es el prototipo aprobado (`docs/design/prototipo-aprobado/index.html`) portado completo a React con solo las correcciones del cliente de octubre de 2026 (`docs/product/correcciones-2026-10/README.md`); la interpretación vigente de esas correcciones es la tabla y la sección "Corrección de la interpretación" de `docs/adr/0016-correcciones-del-cliente.md`, y el carrito sigue `docs/adr/0017-carrito-en-cookie.md`. Donde el prototipo y el código difieran, manda el código.

## Overview

**Creative North Star: "La vitrina limpia"**

Una tienda de barrio seria con la claridad de una vitrina de Apple y la lectura de compra de Amazon. La página es un gris muy suave; sobre ella, tarjetas blancas con una sombra apenas perceptible; dentro de cada tarjeta, la foto del equipo descansa en un recuadro gris para que nada se vea "muy blanco". La identidad viene de la marca: el logotipo oficial (el espiral verde sobre "JORGE H. RESTREPO") y el verde de acción que eligió el cliente. Todo el texto es Roboto, con tamaños y pesos medidos en amazon.com.

El sistema es sobrio y denso como un catálogo real, pero sin marco oscuro: encabezado claro y translúcido (una sola fila en escritorio), pie claro, avisos y hojas sobre blanco, sin franja de categorías y sin textos de relleno. La estructura completa del prototipo sigue ahí: menú lateral en celular, carrusel de ofertas, categorías en círculos, panel de filtros con conteos por opción, carrito, contacto con cotización y mapa, botón flotante de WhatsApp y "Volver arriba". La información de compra sigue el orden de Amazon (condición, título, referencia, precio, ahorro, plazo de oferta) y hay un único color de acción. Se diseña primero para el celular; el escritorio agrega columnas, no componentes nuevos (la barra fija de compra y la hoja de filtros son del celular; el panel lateral de filtros y las flechas de los carruseles, del escritorio).

El movimiento es mínimo y funcional: cambios de color de 0.15 s en botones, la sombra de la tarjeta que crece en 0.2 s al pasar el puntero, el menú que entra de lado en 0.2 s, la hoja de filtros que sube en 0.25 s, el aviso que aparece y la barra de compra que sube en 0.2 s. Todo responde a una acción de la persona; no hay animaciones de entrada al hacer scroll ni carruseles automáticos.

**Key Characteristics:**

- Fondo `page` gris con tarjetas blancas de sombra leve; la foto siempre sobre recuadro `tile` gris.
- Verde de acción `lime` para la acción principal de cada bloque, siempre con texto `ink`.
- Verde de enlace `green` para enlaces, migas, foco, casillas y el acceso "Ofertas".
- Botones y accesos en píldora; tarjetas con radio amplio (18px).
- Tipografía Roboto con la escala de Amazon: títulos de producto en peso regular, títulos de sección en negrita.
- Precio estilo Amazon: cifra grande en Inter 500 con signo pequeño arriba, números tabulares.
- Condición del equipo (Nuevo, Como nuevo, Segunda mano) siempre visible con su color.
- El logo de WhatsApp va en el botón flotante y en los botones con texto que abren el chat; nunca en las tarjetas.
- Móvil primero; objetivos táctiles de 44px; movimiento anulado con `prefers-reduced-motion`.

## Colors

Neutros fríos de Apple (casi negro, grises medios, gris de fondo) con un único verde de acción del cliente y un verde oscuro para texto interactivo.

### Primary

- **Verde de acción del cliente** (`lime`): fondo del botón principal ("Pedir por WhatsApp", "Enviar pedido por WhatsApp", "Agregar al carrito" de la tarjeta, "Cómo llegar", "Enviar solicitud", "Ver el catálogo", "Aceptar y continuar a WhatsApp" del aviso de aceptación), botón de la lupa del buscador, "Ver N resultados" de la hoja de filtros, botón flotante de WhatsApp, acción del aviso ("Ver carrito"), contadores (carrito y filtros activos), insignia "Destacado", marca de cotización enviada, alfiler del mapa y selección de texto. Siempre con texto `ink` encima.
- **Verde de acción encendido** (`lime-hover`): hover del botón principal, del buscador y del botón flotante. Más claro, no más oscuro.
- **Verde de acción presionado** (`lime-pressed`): estado activo del botón principal.
- **Verde pálido** (`lime-pale`, borde `lime-line`): fondo del acceso "Ofertas", del chip actual, de las pastillas de filtros activos, de la variante actual en la ficha y del aviso de tarjetas de la ficha y del carrito.
- **Verde de enlace** (`green`): enlaces de texto ("Ver todas", "Ver catálogo", "Limpiar todo", "Seguir comprando"), migas de pan, enlace de categoría en la ficha, hover de títulos de tarjeta y del carrito, texto de "Ofertas", anillo de foco del buscador y de los campos, anillo `:focus-visible`, `accent-color` de las casillas, contorno del chip, de la variante y de la miniatura actuales, íconos del aviso de tarjetas, financiamiento y datos de la tienda, y la cota del mapa.

### Secondary (semánticos de compra)

- **Rojo de oferta** (`red`): insignia de descuento ("-15 %"), "Oferta hasta el...", "Agotado" en tarjeta y ficha, aviso de producto agotado en el carrito, errores de pedido, carrito y cotización, y borde de campo inválido.
- **Verde ahorro** (`save` sobre `save-bg`): pastilla "Ahorras $...", estado "Disponible" en la ficha y "Abierto 24/7" de la tienda. Es distinto de `green` a propósito: `save` habla de dinero y disponibilidad, `green` de navegación.

### Tertiary (condición del equipo)

- **Nuevo** (`cond-new` sobre `cond-new-bg`): verde, ícono de visto bueno.
- **Como nuevo** (`cond-like-new` sobre `cond-like-new-bg`): azul, ícono de herramienta. Es el único azul del sistema.
- **Segunda mano** (`cond-used` sobre `cond-used-bg`): ámbar tostado, ícono de flechas en círculo (no la llave, que sugería reparación).

### Neutral

- **Tinta** (`ink`): texto principal, texto de botones, chips, insignia "Agotado" e íconos de control. Nunca es fondo: el sistema no tiene superficies oscuras.
- **Tinta 2** (`ink-2`): descripciones, viñetas de "Sobre este equipo", encabezados de la tabla de especificaciones, texto de las tarjetas de condición, introducción de paneles, insignia de financiamiento, prefijo "+57".
- **Tinta 3** (`ink-3`): referencias, metadatos, precio anterior, migas, conteos del panel de filtros, títulos de grupo del menú, marcador del buscador, "Visítanos o escríbenos" del encabezado, texto y enlaces del pie.
- **Página** (`page`): fondo general.
- **Tarjeta** (`card`): tarjetas, paneles, caja de compra, panel de filtros, hoja de filtros, menú lateral, aviso, botones redondos flotantes, pie.
- **Recuadro de foto** (`tile`): fondo gris detrás de cada foto de producto (tarjeta, ficha, miniaturas, destacado, carrito, condición) y fondo del mapa.
- **Suave** (`soft`): recuadros de condición y financiamiento, filas alternas de especificaciones, pastillas de especificaciones del destacado, "Pieza única" del carrito, prefijo del celular, hover de accesos, botones de ícono y botón contorno. Hoy comparte valor con `page` y `tile`; son roles distintos y pueden separarse.
- **Línea** (`line`): borde inferior del encabezado, divisores del pie, del menú, de los grupos de filtros, de la hoja y del resumen del carrito, borde del aviso, de la etiqueta flotante y borde superior de la barra de compra; calles menores del mapa.
- **Línea 2** (`line-2`): contorno de la insignia de financiamiento, de las miniaturas, de las flechas de carruseles y galería y del botón "Volver arriba"; decorativo, no para controles de texto.
- **Borde de controles** (`line-strong`): buscador, chips, botón contorno, campos, selector de orden, contadores de cantidad, variantes e insignia "Agotado".
- **Fondo del encabezado** (`header-bg`): blanco al 86 % con desenfoque; también la barra fija de compra.
- **Velo** (`scrim`): tinta al 40 % detrás del menú lateral, de la hoja de filtros y del aviso de aceptación. Oscurece sin volver negra la página.

### Named Rules

**The One Voice Rule.** El verde del cliente es la única voz de acción. Un bloque (tarjeta, caja de compra, panel, hoja, aviso) tiene como máximo un botón `lime`; lo secundario va en contorno o enlace `green`. En la ficha, "Pedir por WhatsApp" es `lime` y "Agregar al carrito" es contorno.

**The Lime Never Carries White Rule.** Sobre `lime` el texto es `ink` (9.61:1). Blanco sobre `lime` da 1.75:1 y no se usa. `lime` tampoco se usa como color de texto.

**The Condition Owns Its Color Rule.** Verde, azul y ámbar pertenecen a las tres condiciones. No se reutilizan para otra cosa, y una condición no se muestra sin su color e ícono.

### Contrastes verificados (WCAG 2.x, calculados sobre los valores de `tokens.css`)

| Texto o borde / fondo                          | Ratio               |
| ---------------------------------------------- | ------------------- |
| `ink` / `card` · `page`                        | 16.83 · 15.46       |
| `ink-2` / `card` · `soft`                      | 10.01 · 9.20        |
| `ink-3` / `card` · `page`                      | 5.07 · 4.66         |
| `green` / `card` · `page` · `lime-pale`        | 5.09 · 4.68 · 4.71  |
| `ink` / `lime` · `lime-hover` · `lime-pressed` | 9.61 · 10.46 · 8.66 |
| `cond-new` / `cond-new-bg`                     | 5.97                |
| `cond-like-new` / `cond-like-new-bg`           | 6.12                |
| `cond-used` / `cond-used-bg`                   | 6.68                |
| blanco / `red`                                 | 5.71                |
| `save` / `save-bg` · `card`                    | 4.55 · 5.08         |
| borde `line-strong` / `card`                   | 3.62 (WCAG 1.4.11)  |

Todos los pares de texto pasan AA para texto normal (4.5:1). `save` sobre `save-bg` queda justo por encima (4.55) y no admite un fondo más oscuro. `line` y `line-2` no llegan a 3:1 y por eso nunca delimitan un campo de texto; para eso está `line-strong`. Las flechas y "Volver arriba" usan `line-2` porque su forma la da la sombra `--shadow-pop`, no el borde.

## Typography

**Body Font:** Roboto (con Arial, Helvetica Neue, sans-serif), servida por `next/font`.
**Price Font:** Inter 500 (con Arial, Helvetica Neue, sans-serif), solo para la cifra del precio y su signo "$"; token `--font-price` y peso `--weight-price`. Se sirve por `next/font` desde el propio dominio (solo ese peso, subconjunto latino, sin precarga: ADR-0016, 2026-10-31).
**Logotipo:** es la imagen oficial del cliente (espiral verde sobre el nombre en gris oscuro), sin fondo, en `public/brand/logo-jorge-h-restrepo.webp`; los originales están en `docs/brand`. No usa una fuente de la página. Es transparente y su nombre es gris oscuro, y la tienda no tiene tema oscuro: por eso la página declara `color-scheme: only light` (CSS en `tokens.css` y metaetiqueta del layout raíz) y el navegador no la oscurece por su cuenta; con el oscurecimiento automático el logotipo se vería como una caja blanca o con el nombre invisible. Si algún día hay tema oscuro, el logotipo necesitará una variante con el nombre claro elegida con `<picture>` y `prefers-color-scheme`.

**Character:** Roboto es neutra, firme y compacta; reproduce la lectura de catálogo de Amazon sin imitar su marca.

**Por qué Roboto.** Amazon usa Amazon Ember, de uso exclusivo. Se compararon 10 fuentes abiertas con la misma línea de una ficha de Amazon: Roboto es la más cercana en ancho (586px frente a 588px de Ember) y en forma ("a" de dos pisos, "g" de un piso, trazo neutro). Arial, el respaldo de Amazon, se descartó porque cambia mucho entre Windows y Android.

### Escala por sección (medida en amazon.com el 2026-10-17)

| Sección                                                            | Escritorio       | Celular          | Peso      | Tokens                                        |
| ------------------------------------------------------------------ | ---------------- | ---------------- | --------- | --------------------------------------------- |
| Texto general                                                      | 14/20            | 16/20            | 400       | `--text-base`, `--leading-base`               |
| Título de tarjeta y de línea del carrito                           | 16/24            | 14/20            | 400       | `--text-card-title`, `--leading-card-title`   |
| Título de ficha (H1)                                               | 24/32            | 20/28            | 400       | `--text-2xl` / `--text-xl`                    |
| Títulos de página y de sección                                     | 24/32            | 20/28            | 700       | `--text-2xl` / `--text-xl`                    |
| Títulos de panel ("Visita la tienda", contacto)                    | 20/28            | 20/28            | 700       | `--text-xl`, `--leading-xl`                   |
| "Sobre este equipo", "Especificaciones"                            | 20/24            | 20/24            | 700       | `--text-xl`                                   |
| Hoja de filtros, resumen del carrito, menú, vacío, total           | 18/24            | 18/24            | 700       | `--text-lg`, `--leading-lg`                   |
| Título del destacado                                               | 32/38            | 26/32            | 700       | `--text-display`                              |
| Precio en ficha y destacado                                        | 28px, signo 13px | 28px, signo 13px | 500 Inter | `--price-main`, `--price-main-symbol`         |
| Precio en tarjeta y carrito                                        | 28px, signo 13px | 18px, signo 10px | 500 Inter | `--price-card`, `--price-card-symbol`         |
| Precio de la barra fija                                            | -                | 20px             | 500 Inter | `--text-xl`                                   |
| Insignias, referencias, precio anterior, migas, conteos, pie legal | 12/16            | 12/16            | 500 / 400 | `--text-xs`, `--leading-xs`                   |
| Accesos, chips, casillas, enlaces de sección, aviso, etiquetas     | 14px             | 14px             | 500       | `--text-sm`                                   |
| Meta de la ficha, tabla, pie                                       | 14px             | 14px             | 400       | `--text-sm`                                   |
| Botones                                                            | 14px             | 16px             | 500       | `--text-base` (`--text-sm` en `sm` y tarjeta) |
| Campos (buscador, cotización)                                      | 16px             | 16px             | 400       | `--text-input`, evita el zoom de iOS          |

### Hierarchy

- **Display** (700, 26/32 celular, 32/38 escritorio): solo el nombre del producto destacado del inicio.
- **Headline** (700, 20/28 celular, 24/32 escritorio): H1 de catálogo, categoría, carrito y contacto; títulos de sección ("Ofertas vigentes", "Compra por categoría", "Algunos de nuestros productos", "Compra por condición", "También te puede interesar").
- **Product title** (400, 20/28 celular, 24/32 escritorio): H1 de la ficha. Regular, como Amazon.
- **Title** (700, 20/24 en bloques de la ficha; 20/28 en paneles): "Sobre este equipo", "Especificaciones", "Visita la tienda en Medellín", "Solicita una cotización por correo", "¿Prefieres WhatsApp?".
- **Subtitle** (700, 18/24): encabezado de la hoja de filtros, "Menú", "Resumen del pedido", total del carrito, estado vacío y "Agotado" grande de la caja de compra.
- **Card title** (400, 14/20 celular, 16/24 escritorio): título de tarjeta recortado a 3 líneas, y título de línea del carrito.
- **Body** (400, 16/20 celular, 14/20 escritorio): texto general, viñetas de la ficha, recuadros de condición y financiamiento, enlaces del menú (en 500), botones. Es el interlineado de Amazon en celular (16/20, medido de nuevo el 2026-10-17 en una ficha).
- **Control** (500, 14px): accesos, chips, casillas de filtro, selector de orden, etiquetas de campo, aviso, etiqueta flotante, pastillas de filtros activos.
- **Label** (500, 12/16): insignias (descuento en 700), "Ahorras", plazo de oferta, conteos de filtros (400), contadores (700).
- **Price** (Inter 500, `line-height` 1, números tabulares): signo "$" pequeño alineado arriba, cifra sin decimales en formato colombiano. Es la única excepción a Roboto: el precio anterior tachado, "Ahorras", "Oferta hasta" y los textos que lo rodean siguen en Roboto.
- **Logotipo** (imagen oficial, 40 px de alto en celular y 48 px en escritorio, ancho proporcional).

### Named Rules

**The Amazon Ruler Rule.** Tamaños, interlineados y pesos salen de la medición de Amazon y de los tokens `--text-*`, `--leading-*` y `--price-*`. Los títulos de producto van en regular; la negrita es para títulos de sección y de bloque.

**The Official Logo Rule.** El logotipo es la imagen oficial del cliente, sin fondo: la espiral queda siempre sobre el nombre, sin recolorear ni deformar.

**The Unbroken Model Rule.** Los nombres con barra ("B/N", "A3/A4") nunca se parten: `displayName()` une con un carácter invisible después de cada barra. Todo nombre de producto visible pasa por esa función.

**The Tabular Price Rule.** Toda cifra de dinero o cantidad usa `font-variant-numeric: tabular-nums`. La cifra del precio (tarjetas, ficha, barra fija, carrito, destacado y panel) usa además `font-family: var(--font-price)` y `font-weight: var(--weight-price)`; ningún CSS de componente nombra la fuente.

## Layout

- **Contenedor:** ancho máximo 1360px centrado, margen lateral de 16px (celular), 24px (desde 640px) y 32px (desde 1024px).
- **Breakpoints:** 640px (tablet) y 1024px (escritorio). Móvil primero con `min-width`; lo exclusivo del celular (barra de compra) se apaga desde 1024px.
- **Ritmo:** pasos de 4, 6, 8, 10, 12, 16, 24 y 32px. 6 a 12px dentro de una tarjeta, 10 a 14px entre tarjetas, 12 a 20px entre columnas de página, 32px entre secciones del inicio (40px en escritorio).
- **Rejilla de productos:** 2 columnas (gap 10px), 3 desde 640px (12px), 4 desde 1024px (14px). "Algunos de nuestros productos" (los productos de mayor precio) usa 5 columnas en escritorio y muestra 6 tarjetas en celular y tablet. Cada celda se estira a la altura de su fila y la tarjeta la llena (sin `subgrid`).
- **Carriles (rieles):** fila que solo se desplaza en horizontal (`overflow-y: hidden`, `overscroll-behavior-x: contain`: no atrapa el gesto vertical ni arrastra la página en el borde), con imán, que sangra al borde en celular. En celular, columnas de `max(150px, (100% - 44px) / 2)`: dos tarjetas y un asomo de unos 40px de la tercera; bajo 350px, 62 % (una tarjeta y más de media); con una o dos tarjetas llenan el ancho a partes iguales (`:has`). `minmax(200px, 31%)` desde 640px (12px) y cinco tarjetas exactas desde 1024px (14px), ya sin sangrado. Cada elemento se estira a la altura del carril y la tarjeta lo llena (sin `subgrid`). Los círculos de categorías y los accesos rápidos del catálogo siguen la misma regla de desplazamiento solo horizontal. El selector de variantes de la ficha distribuye sus opciones en varias líneas.
- **Encabezado fijo:** `position: sticky` con `safe-area-inset-top`. En celular, una fila con menú, logo y carrito, y el buscador a todo el ancho debajo (113px en total). En escritorio, una sola fila de 68px: logo, buscador (máx. 760px) y accesos ("Contacto", "Ofertas", "Carrito").
- **Inicio:** destacado, ofertas (carril), categorías en círculos, productos de mayor precio (rejilla), compra por condición y "Visita la tienda" (panel), directamente sobre `page`. El H1 existe solo para lectores de pantalla y buscadores.
- **Catálogo:** en celular, una columna con barra de chips desplazable (que sangra al borde), orden y filtros activos sobre la rejilla; los filtros completos van en la hoja inferior. Desde 1024px, panel lateral fijo de 260px a la izquierda (gap 20px), a 16px bajo el encabezado.
- **Ficha:** en celular, una tarjeta con cinco franjas en este orden: fotos, título (con estado), compra (precio, selector de variantes y botones), detalles (condición y "Sobre este artículo") y especificaciones. Desde 1024px, bloque principal a la izquierda (fotos 1.05 : información 1, gap 28px) y caja de compra de 360px fija a la derecha, a 16px bajo el encabezado. Debajo, carril de relacionados.
- **Carrito:** una columna en celular; desde 1024px, lista a la izquierda y resumen de 380px fijo a la derecha.
- **Contacto:** una columna; desde 1024px dos mitades: cotización a la izquierda, WhatsApp y "Visita la tienda" apilados a la derecha.
- **Elementos fijos abajo:** botón flotante y "Volver arriba" a la derecha; aviso centrado; barra de compra a todo el ancho en la ficha móvil. El pie deja 96px abajo en celular (110px con barra de compra) para no quedar tapado.
- `scroll-padding-top` igual a la altura del encabezado para que los anclajes no queden tapados.

## Elevation & Depth

Sistema de capas suaves al estilo Apple. La profundidad se logra con tres tonos (`page`, `card`, `tile`) y una sombra ambiental muy leve en todo lo que es tarjeta o panel. No hay bordes alrededor de las tarjetas.

### Shadow Vocabulary

- **Tarjeta** (`--shadow-card`, `box-shadow: 0 1px 2px rgb(0 0 0 / 4%), 0 4px 16px rgb(0 0 0 / 6%)`): tarjetas de producto, destacado, bloques de ficha, caja de compra, paneles, panel de filtros, líneas y resumen del carrito, tarjetas de condición, círculos de categoría, estado vacío y esqueleto.
- **Barra de compra** (`--shadow-bar`, `0 -6px 20px rgb(0 0 0 / 6%)`): solo la barra fija de compra del celular, con la sombra hacia arriba.
- **Flotante** (`--shadow-pop`, `box-shadow: 0 10px 30px rgb(0 0 0 / 14%)`): hover de tarjetas de producto, de condición y de círculos; y todo lo que flota: aviso, botón flotante de WhatsApp y su etiqueta, "Volver arriba" y flechas de los carriles.
- **Foco de campos** (borde `green` + `box-shadow: 0 0 0 1px` `green`): anillo de 2px en el buscador y en los campos de la cotización, como el resto del foco.
- **Contornos interiores** (`box-shadow: inset 0 0 0 1px`): chips, accesos, variantes, insignias y pastillas de filtros activos usan sombra interior en lugar de borde para no mover el tamaño; 2px `green` marca el chip y la variante actuales.
- **Capas translúcidas:** encabezado y barra fija de compra en `header-bg` con `backdrop-filter: saturate(180%) blur(20px)`; la barra lleva una sombra hacia arriba muy leve.
- **Diálogos:** menú lateral, hoja de filtros y aviso de aceptación son `<dialog>` modales sobre el velo `scrim`, sin sombra propia.

### Named Rules

**The Soft Shelf Rule.** Todo lo que es tarjeta lleva la misma sombra leve; nada lleva sombra dura ni borde de tarjeta. La sombra crece solo como respuesta al puntero o porque el elemento flota sobre la página.

**The Grey Tile Rule.** Ninguna foto de producto se muestra sobre blanco: va en un recuadro `tile` y se funde con `mix-blend-mode: multiply`. La única excepción son los círculos de categoría, blancos con sombra y la foto fundida en ellos.

**The Light Overlay Rule.** Lo que se superpone a la página (aviso, etiqueta del botón flotante, menú, hoja, mapa) es claro. Ninguna capa es oscura; el velo `scrim` solo atenúa.

## Shapes

Esquinas generosas y consistentes por tamaño de objeto: insignias y "Ahorras" 6px (`badge`); buscador, campos, selector, contadores de cantidad, variantes, miniaturas, accesos del encabezado y botones de ícono 10px (`control`); recuadros de foto, condición, financiamiento, mapa y aviso 12px (`tile`); tarjetas de producto, de condición, líneas del carrito, estado vacío y bordes superiores de la hoja 18px (`card`); bloques de ficha, caja de compra, paneles, panel de filtros y resumen 18px (`panel`). Botones, chips, "Ofertas", contadores y pastillas son píldoras (999px); botón flotante, "Volver arriba", flechas, cierre de la hoja, quitar del carrito y círculos de categoría son círculos (50 %).

Las fotos son renders cuadrados mostrados con `object-fit: contain` y aire interior (8 % en tarjeta y condición, 6 % en la foto principal de la ficha). El enlace del título cubre toda la tarjeta con un pseudoelemento que respeta el radio de 18px.

## Components

### Encabezado claro

- Fondo `header-bg` translúcido con desenfoque, línea inferior `line`. Sin franja negra ni franja de categorías, sin "Pedidos por WhatsApp".
- **Celular:** botón de menú (44px, ícono de hamburguesa, hover `soft`), logo y carrito (ícono de 44px con contador en burbuja, oculto si está vacío); buscador debajo.
- **Escritorio:** logo, buscador y tres accesos (48px, padding 0 12px, radio 10px, 14px, hover `soft`): "Contacto" con teléfono y "Visítanos o escríbenos" en 12px `ink-3` encima (la línea pequeña se oculta entre 1024 y 1199px); "Ofertas" con etiqueta; "Carrito" con contador visible aunque sea 0.
- **"Ofertas"** es el acceso destacado: píldora de 44px en `lime-pale` con texto `green` y contorno `lime-line`; en hover el contorno pasa a `lime`.
- **Contador:** píldora `lime` de 20px mín., padding 0 6px, 12px/700 `ink`; el número de unidades se completa con "unidad(es)" solo para lectores.
- **Logo:** espiral de 52x11px (64x14px en escritorio) + palabra en Archivo.

### Buscador

- Campo blanco de 46px con borde de 1px `line-strong` (44px útiles para el campo y la lupa), radio 10px, texto 16px (`--text-input`), marcador `ink-3`; botón `lime` de 52px con lupa SVG a la derecha, hover `lime-hover`. Conserva la búsqueda actual al navegar por el catálogo.
- **Foco:** anillo de 2px `green` sobre todo el control (borde más 1px de sombra).

### Menú lateral (celular)

- `<dialog>` modal de `min(340px, 86vw)` y alto completo, fondo `card`, velo `scrim`; entra deslizándose 24px desde la izquierda en 0.2 s.
- Cabecera de 56px con "Menú" (18px/700) y botón cerrar de 44px; línea inferior `line`.
- Enlaces de 48px, padding 0 16px, `--text-base` en 500, divisor `line`, hover `soft`; las categorías llevan una flecha de 16px en `ink-3`. Grupos "Categorías", "Comprar por" y "Tienda" con títulos de 12px/700 `ink-3`.
- Se cierra con la X, Escape, un clic en el velo, al tocar un enlace o al cambiar de ruta.

### Buttons

- **Shape:** píldora, 44px de alto, padding 0 22px, 500 en `--text-base` (16px celular, 14px escritorio, como "Agregar al carrito" de Amazon), ícono de 20px a 8px del texto. Transición de color de 0.15 s.
- **Principal:** `lime` con `ink`. Hover `lime-hover`, activo `lime-pressed`.
- **Contorno:** blanco con borde `line-strong`. Hover: borde `ink-2` y fondo `soft`. Acciones secundarias: "Ver detalles" del destacado, "Agregar al carrito" de la ficha, "Limpiar filtros", "Preguntar" de la tarjeta agotada, WhatsApp y redes en "Visita la tienda".
- **Tamaños:** normal 44px, grande 50px (mismo texto) y compacto `sm` (44px, padding 0 14px, 14px); bloque al 100 % que puede pasar a dos líneas en 320px. No hay botón más bajo de 44px ni variante oscura.
- **Deshabilitado:** opacidad 0.5 y cursor bloqueado. Mientras se envía, el texto cambia ("Abriendo WhatsApp…", "Enviando…").
- **WhatsApp:** los botones con texto que abren el chat llevan el logo de WhatsApp antes del texto ("Pedir por WhatsApp", "Pedir", "Enviar pedido por WhatsApp", "Preguntar por WhatsApp", "Escribir por WhatsApp", "WhatsApp"). El logo nunca va en tarjetas de producto ni en el encabezado.
- **Botones de ícono** (menú, cerrar, carrito móvil): 44x44px, fondo transparente, radio 10px o círculo, hover `soft`.
- **Enlace de texto:** `green`, 14px/500 (`--text-sm`), 44px de alto, subrayado solo en hover.

### Chips del catálogo

- Píldora de 44px, padding 0 16px, 14px/500, `card` con contorno interior `line-strong`; hover contorno `ink-2`. Fila desplazable que sangra al borde en celular.
- Accesos rápidos: "Ofertas", "Nuevo", "Como nuevo", "Segunda mano" y "Financiamiento"; en celular antecede el chip "Filtros" con ícono y contador `lime` de filtros activos.
- **Actual** (`aria-current`): `lime-pale` con contorno interior de 2px `green` y texto `ink`, igual que la variante actual. Nunca un fondo oscuro.
- Sin "Ocultar agotados".

### Panel lateral de filtros (escritorio)

- Tarjeta `card` de 260px, radio 18px, padding 4px 18px, `--shadow-card`, fija a 16px bajo el encabezado.
- Tres grupos (`fieldset`): "Categoría", "Condición" (con la insignia de cada condición como etiqueta) y "Precio y pago" ("En oferta", "Con financiamiento"). Leyenda 14px/700; divisor `line` entre grupos.
- Cada opción es una casilla de 20px (`accent-color: green`) en una fila de 44px, texto 14px y **conteo** de productos de esa opción a la derecha en 12px `ink-3`.
- Cada casilla navega a la URL de esa combinación sin recargar ni subir la página; la marca cambia al instante.

### Hoja de filtros (celular)

- `<dialog>` modal anclado abajo, hasta 90 % del alto, panel `card` con esquinas superiores de 18px; sube 30px en 0.25 s sobre el velo `scrim`.
- Cabecera con "Filtros" (18/24) y cerrar circular de 44px; cuerpo desplazable con los mismos grupos, casillas y conteos del panel lateral.
- Pie con dos botones de 48px a partes iguales: "Limpiar" (contorno) y el de resultados (`lime`).
- Las casillas de la hoja editan un **borrador** y no navegan: la página no se mueve mientras se eligen. El botón de resultados aplica el borrador con una sola navegación (también si lleva a la página de una categoría) y cierra la hoja. X, velo y Escape la cierran sin aplicar. "Limpiar" solo vacía el borrador. Al abrir se parte siempre de los filtros aplicados.
- El botón dice "Ver N resultados" / "Sin resultados" cuando el borrador es igual a lo aplicado (N es el total del servidor) y "Ver resultados" cuando cambió, porque los conteos de cada opción no se pueden combinar en el navegador.
- El panel lateral de escritorio no cambia: cada casilla navega al instante.

### Orden y filtros activos

- **Orden:** `select` nativo de 44px, padding 0 36px 0 14px, borde `line-strong`, radio 10px, 14px, flecha SVG `ink`. Opciones: "Más relevantes", "Menor precio", "Mayor precio", "Más recientes". A su izquierda, "Resultados para "…"" en 14px `ink-2` cuando hay búsqueda.
- **Filtros activos:** pastillas de 36px en `lime-pale` con contorno `lime-line`, 14px/500, y una X de 44px táctiles (círculo visible de 32px, hover tinta al 6 %); al final "Limpiar todo" como enlace `green`.

### Pastillas y círculos de categoría del inicio

- **Círculos:** círculo blanco de 96px (132px en escritorio) con `--shadow-card` y la foto de la categoría al 84 % fundida con `multiply`; nombre debajo en 14px/500. Fila desplazable en celular, rejilla de 6 en escritorio; hover `--shadow-pop`.

### Tarjetas de condición del inicio

- Tarjeta `card` de radio 18px, padding 10px, `--shadow-card` (hover `--shadow-pop`). En celular, foto de 88px a la izquierda y texto a la derecha; desde 640px, tres columnas con la foto arriba (160px de alto). Insignia de condición como título y explicación en `ink-2`. La sección es el ancla `#condiciones` del pie.

### Insignias

- **Forma base:** 22px mín., padding 2px 8px, radio 6px, 12/16 en 500, ícono SVG de 13px opcional, sin partir.
- **Condición:** Nuevo, Como nuevo y Segunda mano con sus pares de color e ícono propio.
- **Descuento** ("-15 %"): `red` con blanco en 700, esquina superior izquierda de la foto y junto al plazo en la caja de compra.
- **Financiamiento** ("Financiamiento" en tarjeta y carrito, "Acepta financiamiento" en destacado): `soft` con `ink-2`, contorno interior `line-2`, ícono de tarjeta.
- **Destacado:** `lime` con `ink` y estrella.
- **Agotado:** `card` con texto `ink` y contorno interior `line-strong`, centrada sobre la foto, que pasa a opacidad 0.5 y gris al 60 %.

### Bloque de precio

- **Precio:** signo "$" pequeño alineado arriba + cifra en Inter 500 tabular (`--font-price`, `--weight-price`); 28px/13px en ficha y destacado, 18px/10px en tarjeta y carrito de celular y 28px/13px en escritorio. El monto completo se repite en `.sr-only`. En la tarjeta la cifra se ajusta al ancho (`fit` de `PriceTag`, unidades `cqi`): baja de tamaño solo si no cabe, como "$31.410.000" en las cuatro columnas del catálogo a 1024px; los precios cortos siguen en su tamaño.
- **Precio anterior:** 12/16 `ink-3` tachado.
- **"Ahorras $...":** pastilla `save` sobre `save-bg`, radio 6px, 12px/500.
- **"Oferta hasta el [fecha]":** 12/16 en 500 `red` con ícono de reloj de 15px.
- Sin "Precios con IVA incluido" junto al precio; la aclaración vive en el pie.

### Tarjeta de producto

- Blanca, radio 18px, padding 8px 8px 12px (10px 10px 14px en escritorio), sombra `--shadow-card`; hover `--shadow-pop` en 0.2 s. Toda la tarjeta es clicable mediante el enlace del título.
- **Tarjeta en columna flexible:** foto, insignias, título (reserva dos líneas), referencia, precio y botón. La celda se estira a la altura de la fila, así que todas las tarjetas de una fila miden lo mismo (corrección "hay unas fichas más grandes que otras"), y el precio y el botón quedan pegados abajo, alineados entre vecinas. No usa `subgrid`: con él la rejilla podía quedar más baja que sus tarjetas en algunos navegadores de celular (ADR-0016, 2026-11-06).
- **Foto:** recuadro cuadrado `tile` de radio 12px, foto al 8 % de aire fundida con `multiply`; descuento arriba a la izquierda.
- **Insignias:** condición y, si aplica, financiamiento. **Título** de hasta 3 líneas (hover `green`). **Referencia** "Ref. ... · Pieza única" en 12px `ink-3`.
- **Botón:** "Agregar al carrito" `lime` a lo ancho (padding 0 10px, 14px) con ícono de carrito; en tarjetas de menos de 200px dice "Agregar" (el resto queda para lectores) y sin ícono. Una pieza única recién agregada queda deshabilitada como "En el carrito". Agregar muestra el aviso "Agregado al carrito · Ver carrito".
- **Agotado:** foto atenuada, insignia central, "Agotado" en `red` 14px/500 en lugar del precio y botón contorno compacto "Preguntar", que abre WhatsApp con la referencia, sin logo.
- **Foco:** anillo de 2px `green` alrededor de toda la tarjeta (en el pseudoelemento del enlace), no solo del título.
- Sin ícono ni logo de WhatsApp.

### Carril (riel)

- `Rail`: lista horizontal con `scroll-snap` y barra de desplazamiento oculta, para "Ofertas vigentes" y "También te puede interesar". En celular se desliza con el dedo; sin JavaScript sigue siendo una fila desplazable.
- **Flechas** (solo escritorio): círculos `card` de 44px con borde `line-2` (hover `line-strong`) y `--shadow-pop`, a 18px por fuera de los bordes, al 38 % de alto. Avanzan el 80 % del ancho, con desplazamiento suave salvo con movimiento reducido.

### Producto destacado

- Tarjeta grande blanca (radio 18px, sombra leve, padding 10px; 14px en escritorio) con la foto en recuadro `tile`; en escritorio dos columnas 1.15:1 y alto de hasta 620px. La foto también lleva a la ficha.
- Insignias Destacado y descuento sobre la foto; condición y financiamiento; nombre en Display; descripción en `ink-2`; hasta 3 especificaciones en pastillas `soft` de 12px; precio 28px; botón principal "Pedir por WhatsApp" con logo (una unidad, sin selector) y botón contorno grande "Ver detalles", lado a lado desde 640px; referencia en 12px `ink-3`.

### Ficha de producto

- **Bloque principal** (tarjeta radio 18px, padding 12px; 24px en escritorio): galería, insignias, H1 regular, meta en 14px `ink-3` (referencia, enlace `green` a la categoría, "Pieza única"), estado 14px/700 con ícono ("Disponible" o "Disponible: 1 unidad" en `save`, "Agotado" en `red`).
- **Galería:** foto principal cuadrada en `tile` (radio 12px) que se desliza con imán; miniaturas de 56px (64px en escritorio, en columna a la izquierda) en `tile`, radio 10px, borde `line-2`, la actual con 2px `green`; flechas circulares de 44px blancas al 92 % en escritorio; sin leyenda bajo la foto. Pulsar una foto la abre ampliada en un diálogo a pantalla completa (fondo `card`, contador "Foto 2 de 5", flechas de 44px y deslizamiento con el dedo). Las flechas de la galería y del visor no tienen tope: después de la última va la primera.
- **Recuadro de condición** (solo Como nuevo y Segunda mano): radio 12px, padding 12px 14px, fondo y texto de la condición, "Estado del equipo: ..." y la nota.
- **Selector de variantes:** debajo del precio, una fila por dimensión («Tamaño: **Oficio**»). Enlaces de 44px mínimos, texto 14px, radio `control`, contorno `line-strong`; el actual lleva `aria-current="page"`, fondo `lime-pale` y contorno de 2px `green`. Las opciones se distribuyen en varias líneas, sin desplazamiento horizontal a 320px. Solo se ofrecen valores con variantes disponibles; el valor actual permanece aunque esté agotado y lleva «Agotado». Las variantes ocultas nunca aparecen. Cada enlace carga otra ficha con su foto, precio, referencia y especificaciones ([ADR-0024](docs/adr/0024-variantes-de-producto-administradas-desde-el-panel.md)).
- **Detalles:** "Sobre este equipo" con viñetas en texto general `ink-2` (16/20 celular, 14/20 escritorio, como "About this item" de Amazon); especificaciones en tabla de 14px, etiqueta al 44 % en 500 `ink-2` y filas alternas `soft`.
- Debajo, "También te puede interesar" en carril.

### Caja de compra y panel de compra

- **Caja** (`aside`): en celular es una franja de la tarjeta entre divisores `line` (padding vertical 16px); en escritorio, panel propio de 360px, padding 22px, `--shadow-card`, fijo bajo el encabezado.
- Contenido: descuento y "Oferta hasta el ..."; precio 28px con precio anterior y ahorro; recuadro de financiamiento `soft` (radio 12px, ícono `green`); panel de compra; debajo, el aviso de tarjetas: recuadro `lime-pale` con borde `lime-line` de 1px, radio 12px (`--radius-tile`), padding 10/12px, ícono de tarjeta `green` de 20px y texto 14/20 de peso 500 en `ink` ("Recibimos todas las tarjetas, débito y crédito."); es informativo, sin botones ni enlaces, porque la página no cobra.
- **Panel de compra:** contador de cantidad (solo si se puede pedir más de una) con borde `line-strong`, radio 10px, botones − y + de 44px y cifra en 700 tabular; "Pedir por WhatsApp" `lime` grande a lo ancho con logo; "Agregar al carrito" contorno grande con ícono, que en una pieza única recién agregada pasa a "Ya está en tu carrito" deshabilitado. Error en 14px/500 `red` con `role="alert"`.
- **Agotado:** "Agotado" 18px `red`, explicación `ink-2` y "Preguntar por WhatsApp" `lime` con logo.

### Barra fija de compra (ficha en celular)

- Barra a todo el ancho abajo, `header-bg` con desenfoque, línea superior `line`, padding 10px 16px más la zona segura. A la izquierda el precio (20px Inter 500 tabular, y si hay oferta el anterior tachado y el descuento en 12px `ink-3`); a la derecha "Pedir" `lime` con logo de WhatsApp, que ocupa el resto.
- Aparece (sube en 0.2 s) mientras el botón principal está fuera de la pantalla, arriba o abajo; oculta queda `aria-hidden` y fuera del orden de tabulación. Mientras existe, el botón flotante de WhatsApp se oculta y "Volver arriba" sube sobre ella. No existe desde 1024px.

### Carrito

- Encabezado "Carrito" con "N productos" en 14px `ink-3`.
- **Línea** (tarjeta `card`, radio 18px, padding 12px, `--shadow-card`): foto de 88px (120px desde 640px) en `tile`; título en card title (hover `green`); insignias de condición y financiamiento y referencia en 12px `ink-3`; precio; contador de cantidad (como el de la ficha, por formularios) o pastilla "Pieza única" (`soft`, 24px, 12px/700); botón circular de 44px para quitar (hover `soft`), que avisa "Producto quitado del carrito". Un producto agotado muestra en `red` que no se incluirá.
- "Seguir comprando" como enlace `green`.
- **Resumen** (panel `card`, padding 16px; 22px y fijo en escritorio): "Resumen del pedido", filas "cantidad x referencia" con subtotal tabular, total estimado 18px/700 sobre línea `line`, nota 12px `ink-3`, "Enviar pedido por WhatsApp" `lime` grande con logo y, debajo, el mismo aviso de tarjetas de la ficha.
- **Vacío:** estado vacío con ícono de carrito de 32px `ink-3`, "Tu carrito está vacío" y "Ver el catálogo" `lime`.
- Agregar, cambiar cantidades y quitar funcionan sin JavaScript como formularios (ADR-0017). Enviar el pedido exige aceptación vigente también en el servidor; el aviso para obtenerla necesita JavaScript.

### Aviso (toast)

- Un solo `Toaster` en el layout, con `role="status"`. Se dispara con `showToast(texto, acción)` y se cierra solo a los 3.2 s.
- Caja `card` con borde `line`, radio 12px, `--shadow-pop`, 50px mín., padding 6px 6px 6px 16px, 14px/500 `ink`, centrada abajo (84px sobre el borde en celular, 28px en escritorio), máx. 420px. Aparece subiendo 12px con opacidad.
- Acción opcional como píldora `lime` de 44px ("Ver carrito"). Fondo claro, nunca oscuro.

### Formulario de cotización (contacto)

- Panel "Solicita una cotización por correo" con introducción `ink-2`. Campos en una columna con 14px entre ellos: nombre, celular con prefijo "+57", correo, empresa y producto de interés (opcionales, marcados "(opcional)" en `ink-3`), mensaje y autorización de datos (Ley 1581 de 2012).
- **Campo:** 48px, padding 0 12px, borde `line-strong`, radio 10px, `card`, 16px; área de texto de 110px redimensionable vertical; `select` con flecha SVG; prefijo en `soft` con `ink-2` pegado al campo. Foco: borde `green` + 1px de sombra `green`. Inválido: borde `red` y error 14px/500 `red` con ícono de 16px; el foco va al primer campo por corregir.
- **Casillas** de aceptación, dos y separadas (12px entre ellas): "Acepto los Términos y condiciones" y la autorización de datos según la Política de privacidad. 20px con `accent-color: green`, texto 14px `ink-2`, fila de 44px; a la derecha de cada una, el enlace "Leer" (`green`, 14px/500, 44px de alto) que abre el documento en otra pestaña. El enlace nunca va dentro de la etiqueta.
- Botón "Enviar solicitud" `lime` grande a lo ancho.
- **Enviado:** círculo `lime` de 48px con visto bueno `ink`, título 20/28 y texto `ink-2`.
- Junto al formulario, el panel "¿Prefieres WhatsApp?" con "Escribir por WhatsApp" `lime` grande con logo.

### Visita la tienda y mapa

- Va en un panel `card` en el inicio (texto y mapa lado a lado desde 1024px, 1 : 1.1) y apilado en contacto.
- Título "Visita la tienda en Medellín" 20/28; estado fijo "Abierto 24/7" en 14px/700 `save` con punto `save` de 8px; no se calcula con la hora (corrección del cliente del 2026-11-05).
- Lista de datos: título 12px/700 `ink-3` con ícono `green` de 18px (dirección, teléfono y WhatsApp) y valor debajo; el horario no tiene fila propia, lo dice el estado.
- Botones: "Cómo llegar" `lime` con alfiler (abre Google Maps) y "WhatsApp" contorno con logo; luego "Redes sociales" (14px/500) con botones contorno Instagram, Facebook y TikTok.
- **Mapa esquemático:** SVG en recuadro `tile` de radio 12px, padding 12px. Calles `card` sobre `tile`, divisores `line`, carril punteado `line-2`, nombres de calles en 11-12px/700 `ink-3`/`ink-2` en mayúsculas (como las placas), cota de 90 m en `green` y alfiler `lime` con borde `green`. Tiene `role="img"` y la dirección como etiqueta. Siempre en tonos claros.

### Acciones flotantes

- **Botón flotante de WhatsApp:** círculo `lime` de 56px con el logo de WhatsApp de 28px en `ink`, `--shadow-pop`, abajo a la derecha (14px; 24px en escritorio) sobre la zona segura; hover `lime-hover`. Con puntero, muestra a la izquierda la etiqueta "Escríbenos por WhatsApp" (píldora `card`, borde `line`, `--shadow-pop`, 14px/500). No aparece en el carrito ni en contacto, que ya tienen su propio WhatsApp, ni junto a la barra de compra.
- **Volver arriba:** círculo `card` de 44px con flecha, borde `line-2` y `--shadow-pop`, encima del botón flotante (80px; 92px en escritorio; abajo del todo si no hay botón flotante). Aparece con opacidad después de 600px de desplazamiento y fuera de la vista sale del orden de tabulación. Sube con desplazamiento suave salvo con movimiento reducido.

### Migas de pan

- 12px `ink-3`, enlaces `green` subrayados en hover, separador "/". Cada enlace tiene 44px de alto táctil (relleno vertical con margen negativo) sin agrandar la línea. El último elemento es la página actual, sin enlace. Antes de las migas va la flecha "Volver" (icono `ink` de 20px en un objetivo de 44px, hover `soft`): retrocede en el historial si hay una página anterior de la tienda y, si no, lleva a la miga anterior.

### Estado vacío y esqueleto

- Tarjeta blanca radio 18px con sombra leve, centrada, título 18/24 en 700, texto `ink-2` a 46ch y acciones centradas. En el catálogo sin resultados: "Limpiar filtros" (contorno) y "Preguntar por WhatsApp" (`lime` con logo).
- El esqueleto del catálogo repite la rejilla con tarjetas 3:5 y, en escritorio, un panel lateral de 520px.

### Pie claro

- Fondo `card` con línea superior `line`, texto 14px `ink-3`, títulos 14px/700 `ink`. Columnas: marca, "Categorías", "Ayuda" (condiciones, cotización, cómo pedir, "Términos y condiciones" y "Política de privacidad") y "Contacto" (dirección, teléfono, correo, "Redes sociales"); 2 columnas desde 640px y 4 (1.4 : 1 : 1 : 1) desde 1024px. Enlaces `ink-3`, en hover `ink` subrayado, de 44px en pantallas táctiles.
- Línea legal en 12/16 sobre divisor `line`: "© año", derechos y "Precios en pesos colombianos con IVA incluido".

### Aviso de aceptación (Términos y Política)

- Aparece solo al pedir por WhatsApp si falta la aceptación vigente; navegar y agregar al carrito no lo abren. Solo existe en el navegador mientras está abierto (no está en el HTML del servidor).
- `<dialog>` modal centrado de `min(440px, 100vw - 2 × gutter)`, fondo `card`, radio `panel` (18px), sin sombra propia, velo `scrim`; sube 12px con opacidad en 0.2 s.
- Título "Antes de enviar tu pedido" 18/24 en 700, como "Menú" y "Filtros"; texto `ink-2`; dos filas con divisor `line`: casilla de 20px (`accent-color: green`) con su etiqueta en `--text-base`/500 (44px) y, a la derecha y a la altura de la primera línea, "Leer" (`green`, 14px/500, 44px) que abre el documento en otra pestaña.
- "Aceptar y continuar a WhatsApp" `lime` grande a lo ancho, deshabilitado hasta marcar las dos casillas; mientras tanto, encima del botón, "Marca las dos casillas para continuar." en 12/16 `ink-3`, que describe el grupo de casillas.
- "Cancelar" en contorno y Escape cierran sin guardar ni enviar; el foco vuelve al botón que abrió el aviso y las casillas se reinician al abrirlo otra vez. Aceptar continúa el pedido automáticamente. Mientras está abierto, el foco queda dentro (modal nativo).

### Páginas legales

- `/terminos` y `/privacidad`: una columna centrada con el ancho de lectura (72ch más el relleno) con las migas y un panel `card` con `--shadow-card`, radio `panel`; padding 20px 16px (28px 32px en escritorio).
- Título 20/28 (24/32 en escritorio) en 700 `ink` y "Vigente desde el …" en 14px `ink-3` sobre divisor `line`. Secciones numeradas con título 18/24 en 700 `ink`; texto `ink-2`; enlaces `green`.
- Datos del negocio en un recuadro `soft` de radio `tile`, en dos columnas desde 640px: etiqueta 12/16 en 700 `ink-3` y valor `ink`. El NIT y la razón social solo aparecen cuando tienen valor.

### Panel de administración

El panel del prototipo portado al mismo sistema de la tienda, en claro. Componentes en `src/modules/identity/presentation` (ingreso) y `src/modules/catalog/presentation/admin` (lista, editor, nuevo producto, fotos y descuentos). Sin la pestaña de pedidos (los pedidos no se guardan, ADR-0019) ni el aviso sin conexión.

- **Barra clara:** la `adm-bar` negra del prototipo va en claro, como el encabezado de la tienda. Ninguna superficie del panel es oscura.
- **Tarjeta de ingreso** (`SignInForm`): panel `card` de `min(420px, 100%)` centrado, radio `panel`, padding 22px, `--shadow-card`, sin borde. Título "Panel de administración" 20/28 en 700, aclaración en 14px `ink-2`, campos de 48px como los de la cotización y, dentro del de la contraseña, un botón de ícono de 44px para mostrarla (`aria-pressed`). Error en 14px/500 `red` con ícono y `role="alert"`; el foco vuelve a la contraseña. "Ingresar" `lime` grande a lo ancho ("Ingresando…" mientras verifica) y una nota 12/16 `ink-3` sobre el bloqueo tras 5 intentos.
- **Lista con edición rápida** (`AdminProductList`, A7): cuatro conteos (Disponibles, Agotados, Ocultos, Ofertas vigentes) en recuadros `card` de radio `tile`; buscador "Buscar por nombre o referencia" y tres `select` (categoría, estado, condición) de 48px, con los filtros en la URL; "Nuevo producto" (`lime`) y "Descuento a varios" (contorno). Cada producto es una tarjeta `card` de radio 18px con la foto de 64px en `tile`, el nombre en card title, referencia e insignias, y debajo sus controles: el precio, que se edita en el sitio (campo de 44px, "Guardar" y "Cancelar"; Escape cancela), y los botones "Visible", "Agotado" y "Destacado" en píldora de 44px con `aria-pressed` (encendido: `lime-pale` con contorno interior de 2px `green`, como el chip actual), más "Oferta" y "Editar". Un producto oculto se apaga a `soft`. Si el precio nuevo queda por debajo de la oferta, se explica el motivo y se ofrece "Guardar y quitar la oferta" o "Ajustar la oferta". Cada cambio guardado se anuncia por `role="status"`.
- **Editor por secciones** (`AdminProductEditor`): enlace "Productos" para volver, nombre como H1 regular 20/28 (como la ficha) con referencia e insignias, y una sección `card` (radio `panel`, padding 16px, `--shadow-card`) por tema, cada una con su propio "Guardar…": Precio, Estado en la tienda, Condición, Destacado en el inicio, Oferta, Financiamiento, y Fotos y datos. Dos columnas desde 1024px. Las opciones (condición, tipo de descuento) son píldoras de 44px; el financiamiento, un interruptor de 46 × 28px en `green` dentro de una fila de 44px. La vista previa de la oferta va en un recuadro `soft` de radio `tile`, con el precio resultante en 28px tabular y el ahorro en `save`.
- **Fotos** (`photo-manager.tsx`): miniaturas de 132px en `tile` con contorno interior `line-2`, la primera es la principal, con tres botones de 44px debajo (mover antes, mover después, quitar). El navegador reduce cada foto a 1200 × 1200 px con fondo blanco antes de subirla (sección 4.2).
- **Nuevo producto** (`NewProductForm`) y **descuentos** (`BulkDiscountForm`, A13): las mismas secciones `card`; en descuentos se elige "Toda una categoría" o "Los que elija" (casillas de 20px en filas de 44px), porcentaje o precio final, y se ve la vista previa antes de "Aplicar descuento"; "Quitar las ofertas" va en contorno.
- **Objetivos de 44 px:** todo botón, opción, casilla, enlace y control táctil del panel mide 44px o más; los campos, 48px con texto de 16px. Foco visible en `green`, un solo botón `lime` por bloque, sin animaciones de desplazamiento (solo el cambio de color de 0.15 s del interruptor, anulado con `prefers-reduced-motion`).

### Accesibilidad

- **Objetivos táctiles:** 44px mínimo para botones, accesos, chips, casillas, enlaces de sección, migas, X de filtros activos, campos y controles flotantes.
- **Foco visible:** `:focus-visible` con contorno de 2px `green` a 2px; en el buscador y los campos, el anillo rodea todo el control, y en la tarjeta de producto, toda la tarjeta.
- **Movimiento:** `prefers-reduced-motion: reduce` anula animaciones, transiciones y scroll suave; carriles y "Volver arriba" también lo consultan antes de desplazar.
- **Semántica:** íconos SVG decorativos con `aria-hidden`; texto solo para lectores con `.sr-only` (H1 del inicio, etiqueta del buscador y del orden, "al carrito" en tarjetas angostas, conteo de resultados anunciado con `aria-live` sin mostrarse, unidades del contador); chip, variante, miniatura y miga actuales con `aria-current`; aviso con `role="status"`; errores con `role="alert"`; menú y hoja como `<dialog>` modales (Escape cierra); el aviso de aceptación también es un `<dialog>` modal, con título y cierre por Escape o "Cancelar"; botones de ícono con `aria-label`; los enlaces "Leer" nombran el documento y avisan que se abre en otra pestaña.
- **Campos de 16px** para evitar el zoom automático en iOS.

## Do's and Don'ts

### Do:

- **Do** consumir desde los CSS Modules los tokens de `src/shared/ui/tokens.css`, incluidos los de tipografía (`--text-*`, `--leading-*`, `--price-*`).
- **Do** usar `lime` con texto `ink` para la única acción principal de cada bloque, el buscador, los contadores, el botón flotante y la insignia Destacado.
- **Do** poner el logo de WhatsApp en el botón flotante y en los botones con texto que abren el chat.
- **Do** poner cada foto de producto sobre un recuadro `tile` dentro de una tarjeta blanca con `--shadow-card`.
- **Do** igualar las tarjetas de una rejilla o carril estirando la celda y pegando precio y botón al fondo; no usar `subgrid` en ellas.
- **Do** mostrar el conteo de productos junto a cada opción del panel y de la hoja de filtros.
- **Do** mostrar la insignia de condición, con su color e ícono, en todo lugar donde aparezca un producto.
- **Do** pasar todo nombre de producto por `displayName()` para que "B/N" no se parta.
- **Do** ordenar la ficha en celular como fotos y título, luego compra, al final detalles y especificaciones.
- **Do** mantener claro todo lo que se superpone (aviso, etiquetas, menú, hoja, mapa).
- **Do** diseñar primero a 375px y agregar columnas en 640 y 1024px.

### Don't:

- **Don't** volver al marco negro: nada de franja superior negra ni franja de categorías bajo el encabezado.
- **Don't** poner el logo o ícono de WhatsApp en las tarjetas de producto ni el acceso "Pedidos por WhatsApp" en el encabezado.
- **Don't** agregar el filtro "Ocultar agotados" ni ocultar los agotados del catálogo; se muestran al final con su insignia.
- **Don't** mostrar el total de productos ("30 productos") en el encabezado del catálogo; los conteos por opción de filtro sí van.
- **Don't** poner franjas de texto introductorio en el inicio; el H1 queda solo para lectores de pantalla.
- **Don't** escribir "Precios con IVA incluido" junto a los precios; va en el pie.
- **Don't** mostrar fotos sobre blanco puro ni dejar la página "muy blanca".
- **Don't** usar fondos oscuros en avisos, etiquetas, chips seleccionados, insignias o mapas.
- **Don't** usar la llave como ícono de Segunda mano; sugiere reparación.
- **Don't** poner texto blanco sobre `lime`, ni usar `lime` como color de texto.
- **Don't** poner títulos de producto en negrita; regular, como Amazon.
- **Don't** recolorear, deformar ni separar la espiral del nombre en el logotipo, ni reemplazarlo por una recreación.
- **Don't** reutilizar el azul de "Como nuevo" ni el ámbar de "Segunda mano" para otros significados.
- **Don't** agregar animaciones de entrada al hacer scroll, paralajes ni carruseles automáticos.
- **Don't** mostrar estrellas, reseñas ni calificaciones: el negocio no las tiene y no se inventan.
- **Don't** usar el azul de Best Buy, el amarillo de Amazon ni el rojo de Ricoh, ni sus logos o fotos.

## Equivalencias de tokens: prototipo → código

| Prototipo (`:root`)                                               | Código (`src/shared/ui/tokens.css`)                                                   |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `--f` (Figtree)                                                   | `--font-sans`: Roboto vía `next/font` (ADR-0016)                                      |
| `--wm`                                                            | (sin token) el logotipo es la imagen oficial del cliente                              |
| `--ink`, `--ink-2`, `--ink-3` (`#0f1110`, `#454a46`, `#646a65`)   | mismos nombres, valores de Apple (`#1d1d1f`, `#424245`, `#6e6e73`)                    |
| `--page`, `--card`, `--soft`                                      | mismos nombres; `page` y `soft` pasan a `#f5f5f7`                                     |
| `--line`, `--line-2`                                              | mismos nombres, `#e8e8ed` y `#d2d2d7`                                                 |
| (nuevo)                                                           | `--line-strong` `#86868b`: borde de controles con contraste 3:1                       |
| (nuevo)                                                           | `--tile`: recuadro gris detrás de las fotos                                           |
| (nuevo)                                                           | `--header-bg`: encabezado y barra de compra blancos translúcidos                      |
| (nuevo)                                                           | `--scrim`: tinta al 40 % detrás del menú y la hoja de filtros                         |
| `--black`, `--black-2`, `--black-3`, `--on-black`, `--on-black-2` | eliminados con la franja negra, el pie oscuro y el aviso oscuro                       |
| `--lime` `#8dc63f`, `--lime-h`                                    | `--lime` `#96d63e` (color del cliente), `--lime-hover`, nuevo `--lime-pressed`        |
| `--lime-pale`, (literal `#cfe3b3`)                                | `--lime-pale`, `--lime-line`                                                          |
| `--green` `#2f6a12`                                               | `--green` `#3a7d14` (enlaces)                                                         |
| `--red`, `--save`, `--save-bg`                                    | mismos nombres, valores ajustados (`#cc0c39`, `#1a7f37`, `#e8f6ec`)                   |
| `--red-pale`                                                      | eliminado (sin uso)                                                                   |
| `--c-new`, `--c-ln`, `--c-used` y sus `-bg`                       | `--cond-new`, `--cond-like-new`, `--cond-used` y sus `-bg`, fondos más claros         |
| (tamaños escritos a mano)                                         | `--text-*`, `--leading-*`, `--price-*`: escala medida en Amazon                       |
| `--r-badge` 4px, `--r-btn` 8px, `--r-card` 12px, panel 16px       | `--radius-badge` 6px, `--radius-btn` píldora, `--radius-card` y `--radius-panel` 18px |
| (nuevo)                                                           | `--radius-control` 10px, `--radius-tile` 12px                                         |
| `999px`                                                           | `--radius-pill`                                                                       |
| (tarjetas sin sombra)                                             | `--shadow-card`                                                                       |
| `--sh-pop`                                                        | `--shadow-pop`                                                                        |
| (literal `--header-height` implícito)                             | `--header-height` 113px celular / 68px escritorio; `--container`, `--gutter`          |
| `--warn`, `--sh`                                                  | sin uso; no se portaron                                                               |
