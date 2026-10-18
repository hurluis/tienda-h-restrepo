# Análisis de referentes: Sisma Distribuciones y Aniplast

Revisión del 6 de octubre de 2026. Método: navegador real, lectura del DOM, estilos computados y recorrido completo (inicio, categoría, subcategoría, ficha, contacto) a 1440 px y a 375 px.

- https://sismadistribuciones.com.co/
- https://aniplast.com.co/

---

## 1. Resumen en tres líneas

1. Los dos son WordPress + Elementor. Sisma usa WooCommerce en **modo catálogo** (sin precios ni compra). Aniplast tiene WooCommerce instalado pero **arma los productos a mano** en Elementor, con precio.
2. Ninguno permite al dueño cambiar un precio sin entrar al constructor de páginas. Es justo el problema que resuelve nuestro panel de administrador.
3. Lo mejor de Sisma es la **estructura del catálogo** (categorías, REF, búsqueda, vista rápida). Lo mejor de Aniplast es la **ficha comercial** (precio con IVA, lista de características, botón Cotizar).

---

## 2. Ficha técnica

| | Sisma | Aniplast |
|---|---|---|
| CMS | WordPress 7.1.2 + WooCommerce 10.4.4 (`catalog-mode-on`) | WordPress.com (Jetpack, Jetpack Boost); WooCommerce instalado sin uso real |
| Constructor | Elementor 4.3.4 + Elementor Pro 3.22 + ElementsKit + Slider Revolution 6.7.12 | Elementor 4.3.4 + Elementor Pro |
| Tema | "temes" (es WoodMart renombrado: clases `wd-*`, `woodmart-ajax-search`) | Hello Elementor |
| JavaScript | jQuery 3.7.1, Swiper 8, particles.js, anime.js, jarallax, cursor personalizado. **~60 scripts** | jQuery, Google Tag Manager + gtag, Jetpack Stats. ~27 scripts |
| CSS | **~70 hojas de estilo** separadas | Concatenado por Jetpack Boost |
| Fuentes | Montserrat (títulos), Jost (texto y menú), HK Grotesk Pro (footer y fichas). Carga además Roboto y Roboto Slab | Libre Franklin (casi todo), Oswald (un H2), Helvetica |
| Íconos | Font Awesome 5, eicons, ekiticons, dashicons | Font Awesome 5 (+ shims v4), eicons, dashicons |
| Formularios | Formulario propio del tema en /contact-us | Elementor Pro Forms |
| Mapa | iframe `maps.google.com/maps?q=...&z=10&output=embed` | iframe `maps.google.com/maps?q=aniplast&z=17&output=embed` |
| Analítica | Atribución de pedidos de WooCommerce (sourcebuster) | GTM + gtag + Jetpack Stats |

---

## 3. Sistema visual medido (estilos computados)

### Sisma
| Elemento | Valor |
|---|---|
| Color de marca | Violeta `#3C2A99` (títulos, footer, sidebar) |
| Acento | Amarillo `#FBB900` (botones, ondas, barra de copyright) |
| Texto | `#777777` cuerpo, `#333333` oscuro |
| H2 principal | Montserrat 52 px / 700, violeta |
| H2 secundario | Montserrat 40 px / 400 |
| Párrafo | Jost 16 px, interlineado 36 px (2,25: demasiado suelto) |
| Menú | Jost 13 px, mayúsculas, padding 27 px 20 px |
| Botón | Jost 15 px, padding 12 px 24 px, radio 3 px, fondo amarillo, texto blanco (contraste bajo) |
| Contenedor | 1140 px |
| Grilla de productos | 3 columnas (`col-lg-4`) de ~282 px + sidebar izquierda |
| Foto de producto | 400×500 (4:5), radio 8 px, **con texto incrustado** y diseño distinto en cada ficha |
| Decoración | Ondas SVG amarillas como divisores, "píldora" violeta para lanzamientos, fotos en círculo |

### Aniplast
| Elemento | Valor |
|---|---|
| Color de marca | Coral `#FA665E` (header, footer, logo) |
| Acento | Celeste `#49ABD7` (botones, tarjetas) |
| Texto | Gris `#8A8A8A`, negro en bandas con foto |
| H1 | Libre Franklin 100 px / 700 (hay **4 H1** en el inicio) |
| H2 | Oswald 83 px / 900 |
| H3 | Libre Franklin 30 px / 800 |
| Menú | 24 px / 600 |
| Párrafo | 24 px / 500, interlineado 36 px (grande para lectura larga) |
| Botón | 16 px / 600 mayúsculas, padding 15 px 30 px, radio 4 px |
| Inputs | Borde 1 px `#69727D`, radio 3 px, 14 px |
| Contenedor | 1040 px |
| Header | Estático, **222 px de alto** |
| Imágenes | Radio 25 px |

---

## 4. Arquitectura de información y flujo

**Sisma**
Inicio (slider, "Nuestra empresa", "Nuevos lanzamientos", "Nuestros productos") → Productos → 7 categorías (Equipos de oficina, Identificación, Encuadernación, Laminación, Guillotinas, Línea scrap, Sublimación) con subcategorías → Ficha (pestañas Descripción / Detalles técnicos / Video). **Sin precios.** Contacto en página aparte. Política de datos como PDF enlazado desde el menú principal.

**Aniplast**
Inicio → Productos (4 bloques grandes) → Categoría (2 bloques) → Subcategoría (guía de compra "Escoge correctamente tu anilladora" + bloques de producto con precio). **Tres clics para ver un precio.**

---

## 5. Componentes clave

| Componente | Sisma | Aniplast |
|---|---|---|
| WhatsApp | Botón flotante verde a media altura, derecha. Enlace corto `wa.me/message/...`: mensaje fijo, no dice qué producto | Botón en el header + "COTIZAR" en cada producto. `api.whatsapp.com/send?text=Hola! quisiera recibir información acerca de` : **no incluye el producto** |
| Volver arriba | Sí: círculo 50 px, fijo abajo a la derecha (20 px), fondo blanco 90 % | No tiene |
| Formulario | Nombre, Correo, Teléfono, Mensaje. Nada obligatorio, sin consentimiento, una etiqueta dice "Untitled" | Nombre, Correo, Teléfono móvil*, ¿Sobre qué producto?*, ¿Cómo prefieres que te contactemos? (Chat / Llamada), Acepto política de datos* |
| Etiquetas | Placeholder como etiqueta | Placeholder como etiqueta |
| Ficha de producto | Título, galería, pestañas, viñetas técnicas. Sin precio ni botón propio | Título en banda, subtítulo, **precio grande "IVA incluido"**, 4-5 características con check, foto a la derecha, botón Cotizar, nota "Envíos nacionales" |
| Footer | Logo, texto, redes (Facebook, Instagram, YouTube, TikTok), contacto con íconos, mapa, logos de pago, copyright | Formulario, logo, Términos y condiciones, copyright |

---

## 6. Problemas detectados (no los repetimos)

1. **Peso**: constructor de páginas + slider + partículas + cursor personalizado + ~60 scripts y ~70 CSS en Sisma.
2. **Interfaz de tienda falsa**: Sisma muestra carrito, wishlist y "My account" (barra inferior en móvil) aunque no vende en línea.
3. **Inglés mezclado**: "Quick view", "Search for products", "SIGN IN", "No products in the cart".
4. **SEO de Sisma**: `<title>` = "sisma", sin meta description, slug que no corresponde al producto (`anilladora-selectta` muestra "iBIND REF A15"), copyright 2023.
5. **Accesibilidad de Sisma**: `user-scalable=no` en el viewport (bloquea el zoom), botón blanco sobre amarillo con contraste bajo.
6. **Aniplast**: 4 H1 en el inicio, header de 222 px (en móvil ocupa casi media pantalla), párrafos a 24 px, letra capitular rota ("I mportadores"), errores de ortografía ("diferentres", "propópstio", "eficiiencia").
7. **Formato de precio**: Aniplast usa coma de miles (`$2,350,250`). En Colombia es punto: `$ 2.350.250`.
8. **Precios incrustados en el constructor**: cambiar un precio exige editar la página en Elementor.
9. **WhatsApp sin contexto**: el negocio no sabe qué producto ni que el cliente vino de la web.
10. **Fotos inconsistentes**: cada foto de producto trae texto y plantilla distinta; el catálogo se ve desordenado.
11. **Móvil de Sisma**: la sidebar de categorías empuja los productos dos pantallas hacia abajo.

---

## 7. Qué sí tomamos

| De dónde | Qué |
|---|---|
| Sisma | REF visible en cada producto (el comprador de papelería busca por referencia) |
| Sisma | Búsqueda dentro del catálogo y vista rápida del producto |
| Sisma | Categorías con filtro inmediato, pero como chips horizontales, no sidebar |
| Sisma | WhatsApp flotante + volver arriba apilados abajo a la derecha |
| Sisma | Footer con redes, contacto con íconos y enlace a política de datos |
| Aniplast | Precio visible con "IVA incluido" y 3-5 características en lista corta |
| Aniplast | Botón de cotizar en cada producto (lo mejoramos: el mensaje lleva nombre y REF) |
| Aniplast | Formulario con "¿Cómo prefieres que te contactemos?" y autorización de datos (Ley 1581 de 2012) |
| Aniplast | Meta description y Open Graph bien puestos |
| Ambos | Mapa embebido junto a dirección, teléfonos y correo |

Todo esto quedó traducido a instrucciones concretas en [prompt-diseno.md](prompt-diseno.md).
