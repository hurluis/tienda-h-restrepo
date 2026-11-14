# ADR-0025: SEO técnico, local y de IA

## Estado

Aceptada. Implementa la [orden 0002](../tareas/0002-seo-tecnico-local-y-de-ia.md). Complementa los ADR-0006, 0015, 0016, 0021, 0022 y 0024.

## Contexto

La tienda necesita identidad local consistente, fichas que los buscadores puedan interpretar y contenido verificable para personas y asistentes. El catálogo cambia desde el panel y cada variante conserva su propia URL. No se pueden inventar reseñas, datos del negocio, fechas de modificación ni condiciones de entrega. El SEO no debe introducir JavaScript de cliente, cambiar la compra ni escribir en producción.

## Decisiones

- `STORE` concentra nombre, dirección, teléfono, ciudad, departamento, país, logo, horario y medios de pago. El layout público publica `Store` con identificador estable `/#negocio` y `WebSite` con la búsqueda real `?q=`. No se publican coordenadas ni rango de precios: no existen datos adecuados confirmados. La imagen del negocio es su logo, no una foto ficticia.
- Un componente por tipo de JSON-LD, con constructores probados. Todos usan `shared/seo/json-ld.tsx`, que escapa `<`. `Product` incluye imágenes absolutas, categoría, marca y modelo cuando existen, condición, oferta y vendedor. «Modelo» se publica como `model`, no como `mpn`: no acredita un número de pieza del fabricante. No hay reseñas, calificaciones, envíos ni devoluciones estructurados.
- `ProductGroup` describe las variantes públicas del grupo, incluidas las agotadas; excluye ocultas. Cada ficha mantiene su canónica y cada variante referencia el mismo grupo. Las dimensiones reconocidas usan propiedades de schema.org; las particulares conservan su nombre y `PropertyValue`. Esto no garantiza elegibilidad para todas las experiencias de variantes de Google.
- Migas visibles y `BreadcrumbList` comparten los mismos elementos. Catálogo y categoría publican `CollectionPage` con `ItemList` de los productos realmente listados, en su orden. Contacto referencia al negocio mediante `ContactPage`. La nueva FAQ comparte las mismas respuestas visibles con `FAQPage`.
- Plantillas de metadatos completas: canónica, Open Graph en `es_CO` y Twitter `summary_large_image`. Se preservan referencia y condición de la ficha y se recorta el texto por palabras. Las fichas usan su foto; inicio, catálogo y categorías usan imágenes de servidor con `next/og` y el logo original. No se añade `hreflang` para un único idioma.
- Todo parámetro en catálogo o categoría provoca `noindex, follow`, conservando la canónica sin consulta; también las categorías vacías. No hay paginación implementada: parámetros desconocidos tampoco crean páginas indexables. El carrito conserva su `noindex` y no se cambia su funcionalidad ni sus metadatos particulares.
- `getCatalogSeoSnapshot` es un caso de uso de lectura, sin agrupar variantes y limitado a productos públicos. El reloj fija la fecha de Colombia y los precios. Su caché vive en `server/catalog-queries.ts`, con la misma vida y etiqueta `catalog`; alimenta sitemap, introducciones y archivos IA. El repositorio expone creación, pero no modificación: `lastModified` usa `createdOn`, y cada categoría la fecha de creación más reciente de sus productos. No se simula actualización con la hora del build. Las páginas legales usan su fecha de vigencia.
- `/llms.txt` sigue la propuesta Markdown de llmstxt.org; `/llms-full.txt` publica todas las fichas públicas, con precio con IVA y fecha, condición, disponibilidad, especificaciones y enlace. No sustituye las páginas HTML ni garantiza recomendaciones. Los textos editables se escapan para no introducir HTML ni enlaces Markdown ajenos.
- `robots.txt` permite explícitamente los agentes solicitados de búsqueda e IA. Todos reciben las mismas exclusiones de carrito y parámetros de acciones. Las Server Actions son POST a la página, no rutas GET independientes; robots no es un control de acceso. El panel sigue sin mencionarse y mantiene su protección existente.
- IndexNow usa `INDEXNOW_KEY` opcional, validada y pública en `/indexnow-key.txt`, con `keyLocation` en los avisos. Sin clave responde 404 y no envía nada. Tras guardar se programa con `after`: lecturas y red ocurren fuera de la respuesta del panel, con timeout de tres segundos y errores registrados sin lanzar ni exponer la clave. Se avisa el catálogo público y el slug editado aunque se oculte. Borrar un grupo conserva sus productos; el panel no tiene operación de borrar productos. Techo conocido: hasta unos miles de fichas; si crece se necesitan eventos con URL afectadas. No hay cola durable ni reintento garantizado: el sitemap sigue siendo el respaldo.
- El bloque «Quiénes somos» se añade al final del inicio, junto a la información de la tienda, sin restaurar la franja introductoria rechazada por el cliente. Las introducciones de categoría viven en una configuración editable y las condiciones salen del catálogo público. FAQ se enlaza desde menú, pie y sitemap. Todo se renderiza en el servidor.

## Alternativas descartadas

- Añadir un proveedor SEO, dependencias, JavaScript de cliente o cambios de esquema: no hacen falta para este alcance.
- Inventar `mpn`, GTIN, reseñas, coordenadas, cobertura de envíos o políticas de devolución: contradice las fuentes disponibles.
- Cambiar las URL o consolidar variantes: cada versión sigue siendo un producto completo (ADR-0024).
- Forzar 404 inicial con `ensureStatic = 'navigation'`: Next 16.4 aplica la exigencia también a los layouts superiores y rechaza `cookies()` incluso dentro de Suspense. El encabezado contiene `CartUnits`, que lee la cookie del carrito. Requeriría cambiar esa funcionalidad. `dynamicParams = false` no es compatible con Cache Components y además impediría productos nuevos; quitar `partialPrefetching` global alteraría el rendimiento y la navegación; interceptar en `proxy.ts` está fuera del alcance. Se conserva la deuda: primera visita inexistente puede responder 200 con `noindex`; tras generarse en caché responde 404. Las e2e comprueban ambos pasos, también en categorías.
- Esperar IndexNow dentro de la acción o fallar el guardado si el servicio falla: penalizaría al administrador sin mejorar la integridad del catálogo.

## Consecuencias

El dueño debe confirmar el horario físico 24/7, precios, estado, fotos y condiciones; completar coordenadas y presencia local; verificar Search Console y Bing; activar IndexNow en el dominio definitivo. Nada de ello se hace contra producción en esta orden. Las fotos de categoría siguen siendo decorativas porque el enlace ya tiene el nombre visible; las fotos de producto tienen textos descriptivos con nombre y vista. Carrito, pedido, cotizaciones, sesión, CSP, proxy, videos y lógica de variantes permanecen intactos.

Google no exige archivos IA ni marcado especial para sus funciones generativas. Su resultado enriquecido FAQ fue retirado en mayo de 2026; se conserva `FAQPage` por semántica, sin prometer ese resultado. Implementar SEO facilita descubrimiento e interpretación, pero no asegura posiciones, indexación ni recomendaciones. Fuentes y tareas operativas en la [guía SEO](../seo/README.md).
