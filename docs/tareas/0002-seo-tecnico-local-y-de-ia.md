# 0002: SEO técnico, local y de IA (búsqueda generativa)

- Rama: `feat/seo` (ya creada desde `main`; trabaja en ella).
- Antes de empezar lee: `AGENTS.md`, `graphify-out/GRAPH_REPORT.md`, `docs/architecture/README.md`, los ADR 0006, 0016, 0021, 0022 y 0024, `docs/product/requisitos-funcionales.md` (N1 y N2), `DESIGN.md` y `src/shared/config/store.ts`. Para cualquier API de Next.js 16 (metadata, `sitemap`, `robots`, rutas de manejador, `opengraph-image`) consulta primero `node_modules/next/dist/docs/` y sigue lo que dice esa versión, no lo que recuerdes.

## Objetivo

Que la tienda Jorge H. Restrepo (Medellín) aparezca y sea recomendada:

1. En Google y Bing cuando alguien busca sus productos o categorías ("impresoras Medellín", "guillotina usada Medellín", "papel fotográfico A4 Medellín", "tóner Ricoh MP 4001"), con resultados enriquecidos (precio, disponibilidad, migas).
2. En búsquedas locales y en Google Maps (negocio físico en Carrera 70A # 43-29, Medellín).
3. En asistentes de IA (ChatGPT, Claude, Perplexity, Gemini, Copilot y las vistas generales con IA de Google) cuando alguien les pregunta dónde comprar estos equipos o insumos en Medellín. Para eso los rastreadores de IA deben poder leer la tienda y encontrar hechos claros, verificables y consistentes sobre el negocio y su catálogo.

## Estado actual (no lo rehagas, mejóralo)

- Metadatos: título por defecto y plantilla en `src/app/layout.tsx`; `generateMetadata` en ficha y categoría; canónicas en inicio, catálogo, categoría y ficha; `noindex` en carrito, panel, 404 de ficha/categoría y categorías vacías.
- `src/app/sitemap.ts` (inicio, catálogo, contacto, legales, categorías con productos, todas las fichas) y `src/app/robots.ts` (permite todo y apunta al sitemap; no nombra el panel a propósito).
- `ProductJsonLd` (`schema.org/Product` con oferta, condición y disponibilidad). No hay datos estructurados del negocio, de migas, de listas ni de grupos de variantes.
- Las variantes (ADR-0024) son productos con URL propia unidos por `variant` (grupo, opciones, posición).

## Alcance

### 1. Datos estructurados (JSON-LD), un componente por tipo, probados

- **Negocio**: en el layout de la tienda, un nodo `Store` (subtipo de `LocalBusiness`) con `@id` estable (`<sitio>/#negocio`): nombre, descripción, URL, logo, imagen, teléfono, correo, dirección postal completa (`addressLocality: Medellín`, `addressRegion: Antioquia`, `addressCountry: CO`), `areaServed`, horario 24/7 (`openingHoursSpecification` de lunes a domingo, 00:00–23:59), `sameAs` con Instagram, `priceRange` solo si se puede derivar de forma honesta, métodos de pago aceptados (`paymentAccepted`) según `STORE.paymentNotice`. Más un nodo `WebSite` con `publisher` apuntando al `@id` del negocio y `potentialAction` `SearchAction` hacia la búsqueda real del catálogo. Toda la información sale de `STORE`; si falta un dato (por ejemplo coordenadas), no lo inventes: déjalo fuera y anótalo en la entrega.
- **Ficha**: completa `Product` con `brand` (de la especificación "Marca" cuando exista), `mpn`/`model` cuando exista "Modelo", `category`, `url`, `seller` = `@id` del negocio, imágenes absolutas. Si el producto pertenece a un grupo de variantes, publica además `ProductGroup` con `productGroupID`, `variesBy` (mapea "Color", "Tamaño" y similares a las propiedades de schema.org cuando aplique; el resto como `additionalProperty`) y `hasVariant` con las variantes visibles, y en cada variante `isVariantOf`. Sigue la guía de Google para variantes de producto.
- **Migas**: `BreadcrumbList` en ficha y categoría, coherente con las migas visibles.
- **Categoría y catálogo**: `CollectionPage` + `ItemList` con los productos listados (URL y posición).
- **Contacto**: `ContactPage` que referencia el `@id` del negocio.
- **Preguntas frecuentes**: ver punto 4.
- Prohibido: `aggregateRating`, `review` o cualquier dato no verificable. Nada de envíos ni devoluciones que el negocio no haya confirmado: el pedido se cierra por WhatsApp y se recoge o coordina en la tienda.
- Un solo ayudante para serializar JSON-LD de forma segura (escapar `<`), reutilizado por todos los componentes.

### 2. Metadatos y técnica

- Títulos y descripciones por plantilla, únicos por página, con intención local ("en Medellín") y en el largo recomendado (título ≲ 60 caracteres útiles, descripción 120–160). Ficha: nombre + referencia + condición; descripción a partir de la descripción del producto recortada sin cortar palabras, con precio y "Medellín".
- Open Graph y Twitter (`summary_large_image`) completos en todas las páginas públicas: título, descripción, URL canónica, `locale: es_CO`, imagen. Imagen social: la foto del producto en la ficha; para inicio, catálogo y categoría una imagen generada con `opengraph-image` (logo, nombre, ciudad, categoría) siguiendo `DESIGN.md`, sin dependencias nuevas.
- Canónicas: el catálogo y la categoría con filtros, orden o búsqueda (`searchParams`) deben canonicalizar a la URL sin parámetros y no indexar combinaciones de filtros (`noindex, follow`), salvo la primera página limpia. Revisa también la paginación si existe.
- 404 real: hoy la primera visita a una ficha o categoría inexistente responde 200 con `noindex` (deuda del ADR-0006). Haz que responda 404 si se puede sin romper el prerenderizado ni el rendimiento (ADR-0022); si no se puede, explica por qué en la entrega.
- `sitemap.ts`: `lastModified` real por producto (fecha de actualización si el repositorio la expone; si no, la de creación) y por categoría (la más reciente de sus productos); `images` en cada ficha. Las variantes siguen cada una con su URL.
- `robots.ts`: permite explícitamente a los rastreadores de búsqueda e IA (`Googlebot`, `Bingbot`, `Google-Extended`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Applebot`, `Applebot-Extended`, `CCBot`) y bloquea para todos `/carrito` y las URL de acciones. Sigue sin nombrar la ruta del panel.
- `alt` de imágenes: revisa que todas las fotos de producto tengan un texto alternativo descriptivo (nombre del producto y vista), no vacío ni repetido.
- `lang="es-CO"` ya existe; agrega `alternates.languages` solo si aporta (un solo idioma: probablemente no).
- IndexNow (lo usan Bing, y con él ChatGPT Search y Copilot): ruta pública con la clave y aviso a IndexNow cuando el panel crea, edita o borra productos o grupos. Clave en la variable de entorno nueva `INDEXNOW_KEY` (documentada en `.env.example` y validada en `env.ts`); si está vacía, la función no hace nada. El aviso no puede hacer fallar ni demorar la acción del panel (fuera del camino crítico, con tiempo límite y errores registrados, no lanzados).

### 3. SEO de IA (búsqueda generativa)

- `/llms.txt` (ruta de manejador en `src/app/llms.txt/route.ts`, siguiendo la propuesta de llmstxt.org): quién es el negocio, qué vende, dónde está, cómo se compra (WhatsApp, tienda física, cotización por correo), condiciones de los equipos (Nuevo, Reacondicionada, Importada de segunda, con su significado de `product-condition.ts`), enlaces a categorías y páginas clave. Generado desde los datos reales, con la misma caché del catálogo.
- `/llms-full.txt`: el catálogo completo en Markdown (por categoría: nombre, referencia, condición, precio con IVA y fecha, disponibilidad, especificaciones principales, URL de la ficha). Solo productos públicos.
- Contenido citable y verificable en la propia tienda (los asistentes citan páginas con hechos claros):
  - Inicio: un bloque breve y real "Quiénes somos" con lo que vende, ciudad, dirección, horario 24/7 y cómo comprar. Sin texto de relleno ni frases de marketing vacías (N4: no debe parecer hecho con IA).
  - Categorías: un párrafo introductorio útil por categoría (qué hay, para quién, condiciones disponibles) generado a partir de datos reales del catálogo o de textos definidos en un solo módulo de configuración que el dueño pueda editar. Nunca inventes marcas, cantidades ni promesas.
  - Página nueva `/preguntas-frecuentes` con `FAQPage`: cómo comprar, cómo funciona el pedido por WhatsApp, qué significa cada condición, si los precios incluyen IVA, dónde queda la tienda y horario, medios de pago, financiamiento, garantía (solo lo que la tienda ya dice: "Antes de comprar te confirmamos por WhatsApp el estado y la garantía"), cotizaciones. Respuestas solo con hechos que ya existen en el código o la documentación; si una respuesta necesita un dato del dueño, no la publiques y anótala en la entrega. Enlázala desde el menú/pie y el sitemap.
- Coherencia de identidad (NAP): nombre, dirección y teléfono idénticos en pie, contacto, JSON-LD y `llms.txt`, todos desde `STORE`.

### 4. Documentación

- ADR-0025 "SEO técnico, local y de IA": contexto, decisiones, alternativas descartadas y consecuencias.
- `docs/seo/README.md`: qué se implementó (por página), cómo verificarlo (Rich Results Test, Schema Markup Validator, Search Console, Bing Webmaster Tools, prueba de `llms.txt`) y una **lista de tareas del dueño fuera del código**, priorizada: Google Search Console y Bing Webmaster Tools (verificación y envío del sitemap), Perfil de Negocio de Google con la misma información NAP, reseñas reales de clientes, fotos de la tienda, coordenadas, horario confirmado, cómo y cuándo pedir que la IA lo mencione (presencia en directorios locales, Instagram coherente), qué datos faltan para completar los datos estructurados.
- Actualiza `docs/architecture/README.md`, `docs/roadmap.md` y `.env.example`.

## Lo que no se toca

Pedido por WhatsApp y su mensaje, carrito (salvo `noindex`), cotizaciones, panel (salvo el aviso a IndexNow), sesión, CSP y `proxy.ts` (si la CSP bloquea algo nuevo, detente y explícalo), variantes, videos, precios, diseño visual existente y rendimiento (ADR-0022: no agregues JavaScript de cliente para SEO; todo en el servidor). Sin cambios de esquema en la base. Si algo de esto tiene que cambiar, detente y explícalo en la entrega.

## Restricciones

- Nunca escribas en la base de producción ni apliques migraciones. Trabaja con `DATABASE_URL` vacía (catálogo de demostración).
- Sin dependencias nuevas. No debilites lint, arquitectura ni cobertura. Respeta las capas: los datos estructurados son presentación; los datos salen de casos de uso y de `STORE`.
- Textos en español de Colombia, claros y verificables. Nada de reseñas, cifras ni afirmaciones inventadas.

## Terminado

Con la salida real de los comandos:

1. `npm run verify` en verde (tipos, lint, arquitectura, formato y pruebas con cobertura). Pruebas unitarias de cada constructor de JSON-LD, de los metadatos por plantilla, de `robots`, `sitemap`, `llms.txt`, `llms-full.txt` y de IndexNow (sin red real).
2. `npm run build` correcto.
3. Pruebas e2e solo de SEO (no hace falta correr toda la suite): en un archivo nuevo `e2e/seo.spec.ts`, que cada página pública tenga título, descripción, canónica y Open Graph; que el JSON-LD de inicio, categoría, ficha (con y sin variantes), contacto y preguntas frecuentes sea JSON válido con los tipos esperados; que `robots.txt`, `sitemap.xml`, `llms.txt` y `llms-full.txt` respondan 200 con el contenido esperado; que una ficha inexistente responda 404 (o lo documentado). Si el sandbox no deja abrir el navegador, dilo en la entrega.
4. Revisión propia del diff completo contra esta orden antes de entregar.
5. Commit en `feat/seo` (autor `hurluis <luismiguelgiraldohurtado@gmail.com>`, mensaje en español, sin mencionar asistentes ni `Co-Authored-By`) y `git push -u origin feat/seo`. No unas nada a `main`.

## Entrega

Implementación completada en `feat/seo`, con catálogo de demostración (`DATABASE_URL=''`) y avisos externos desactivados (`INDEXNOW_KEY=''`). No se aplicaron migraciones, no se escribió en producción ni se tocó el servidor ajeno de 3000. Sin dependencias nuevas.

### Cambios por página

- **Inicio:** identidad `Store`/`WebSite`, metadatos locales, imagen social con logo original y «Quiénes somos» al final, sin recuperar la franja introductoria eliminada por el cliente.
- **Catálogo y categorías:** `CollectionPage`/`ItemList`, migas estructuradas, introducciones editables y condiciones reales; imágenes sociales generadas por servidor. Toda consulta canonicaliza a la ruta limpia y lleva `noindex, follow`; categorías vacías fuera del sitemap.
- **Fichas:** `Product` enriquecido, vendedor, marca/modelo cuando existen, imágenes absolutas y `ProductGroup` con variantes públicas. Se preservan precio, condición, selector, compra y videos. Textos alternativos descriptivos en fotos; imágenes de categoría decorativas y carrito sin cambios.
- **Contacto, legales y FAQ:** metadatos propios, `ContactPage` y nueva FAQ con respuestas visibles idénticas al JSON-LD; enlaces en menú, pie y sitemap. Formulario y textos legales sin cambios.
- **Descubrimiento:** sitemap con fechas de creación reales e imágenes; robots con todos los agentes solicitados; `/llms.txt` y `/llms-full.txt` con la caché del catálogo. IndexNow opcional, validado, público en `/indexnow-key.txt` y programado con `after`, timeout y errores absorbidos.
- **Documentación:** ADR-0025, guía `docs/seo/README.md`, arquitectura, roadmap y `.env.example` actualizados.

### Decisiones y revisión propia

Revisado el diff completo contra alcance, capas, hechos y superficies excluidas. Se corrigió durante la auditoría un problema real de imágenes sociales: las rutas de convenciones bajo grupos pueden llevar identificadores generados por Next. Categorías y catálogo dejan que Next resuelva sus imágenes; la imagen común está en la convención de la raíz, con URL estable. Las pruebas solicitan tanto la imagen Open Graph como Twitter y verifican respuesta 200 de imagen, no solo la presencia de etiquetas.

No se inventó `mpn`: una especificación «Modelo» acredita `model`, no un número de pieza del fabricante. No se añadieron reseñas, calificaciones, coordenadas ni políticas de envío/devolución. No existe fecha de modificación en el repositorio: se usa creación conforme a la orden. Los grupos mantienen también las variantes agotadas y excluyen ocultas. Las dimensiones particulares no garantizan elegibilidad para la experiencia de variantes de Google.

**404 inicial:** se conserva y comprueba la deuda: una URL inexistente puede responder 200 con `noindex` en su primera visita y 404 después de generarse en caché. `ensureStatic='navigation'` de Next 16.4 también afecta los layouts superiores y rechaza la cookie del contador del carrito incluso dentro de Suspense. Las alternativas requieren modificar carrito, prerenderizado global o `proxy.ts`, fuera del alcance. Justificación completa en ADR-0025.

### Comandos y resultados reales

Todos los comandos de aplicación se ejecutaron con `DATABASE_URL='' INDEXNOW_KEY=''`.

| Comando                                           | Resultado                                                                                                                                                                                                                         |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run verify`                                  | Verde: tipos, lint, arquitectura, formato y **127 archivos / 1.381 pruebas**. Cobertura: líneas **99,88 %**, sentencias **99,71 %**, funciones **100 %**, ramas **98,71 %**.                                                      |
| `npm run build`                                   | Correcto con Next **16.4.2**, Cache Components y Partial Prefetching conservados. También se reconstruyó producción en cada corrida e2e.                                                                                          |
| `npm run test:e2e -- e2e/seo.spec.ts`             | Intentado. El sandbox impidió arrancar Chrome (`SIGABRT` / `EPERM`); las 28 pruebas de esa primera corrida no llegaron a comprobar la tienda. No se presenta como un verde.                                                       |
| `npm run test:e2e -- e2e/seo.spec.ts --grep HTTP` | **26 pruebas aprobadas**, en los dos proyectos configurados, sobre producción en **3100**: HTML de rastreador, metadatos, imágenes accesibles, JSON-LD, filtros, archivos y URL inexistentes.                                     |
| `git add …` / commit / push                       | Bloqueado al preparar el commit: el sandbox permite leer `.git` pero no escribirlo. Git respondió `Unable to create …/.git/index.lock: Operation not permitted`. No se creó ningún commit ni se intentó publicar una rama sin él. |
| `git diff --check`                                | Sin errores de espacios. Revisión propia del diff completada.                                                                                                                                                                     |

Las pruebas de navegador permanecen en `e2e/seo.spec.ts`; hay que ejecutar el archivo completo fuera del sandbox para confirmar navegación y visibilidad. Las HTTP verifican respuestas de producción y no requieren abrir Chrome. IndexNow se probó con red simulada; no se enviaron avisos reales.

### Datos del dueño y pendientes externos

Confirmar dominio definitivo, horario de atención física 24/7, precios, estados y definiciones de condición. Aportar coordenadas y fotos reales de tienda/unidades, y confirmar identificadores de fabricante y condiciones comerciales antes de ampliar el marcado. No hay datos suficientes para `priceRange`, GTIN, MPN o políticas de entrega estructuradas.

Quedan fuera del código: verificar Search Console y Bing, enviar sitemap, reclamar/verificar el Perfil de Negocio con el mismo NAP, recoger reseñas reales, mantener Instagram/directorios coherentes, activar IndexNow y comprobar los validadores tras desplegar. Guía priorizada en `docs/seo/README.md`. Google retiró el resultado enriquecido FAQ en mayo de 2026: se publica por semántica, sin prometer ese resultado ni recomendaciones automáticas. `llms.txt` tampoco garantiza posicionamiento.

**Publicación pendiente por permisos del entorno:** la implementación permanece en el mismo directorio y en `feat/seo`, sin commit ni push. La política de aprobación de esta sesión es `never`, por lo que no se pudo solicitar elevación para escribir `.git`. Hay que habilitar esa escritura o ejecutar fuera del sandbox:

```bash
git add .env.example playwright.config.ts docs/architecture/README.md docs/roadmap.md docs/adr/0025-seo-tecnico-local-y-de-ia.md docs/seo/README.md docs/tareas/0002-seo-tecnico-local-y-de-ia.md e2e/seo.spec.ts src
DATABASE_URL='' INDEXNOW_KEY='' git -c user.name='hurluis' -c user.email='luismiguelgiraldohurtado@gmail.com' commit --author='hurluis <luismiguelgiraldohurtado@gmail.com>' -m 'Añade SEO técnico y local, datos estructurados y descubrimiento del catálogo'
DATABASE_URL='' INDEXNOW_KEY='' git push -u origin feat/seo
```

No se unió nada a `main`.
