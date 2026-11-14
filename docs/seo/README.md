# SEO técnico, local y de IA

Implementación y límites: [ADR-0025](../adr/0025-seo-tecnico-local-y-de-ia.md). Resultados de validación: [entrega de la orden 0002](../tareas/0002-seo-tecnico-local-y-de-ia.md#entrega).

## Por página

| Página                 | Implementación                                                                                                                                                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Toda la tienda pública | Identidad `Store` y `WebSite` desde `STORE`, horario, medios de pago y búsqueda real; serializador JSON-LD seguro.                                                                                                     |
| Inicio                 | Metadatos locales, imagen social con logo original y bloque breve «Quiénes somos» al final.                                                                                                                            |
| Catálogo               | Canónica limpia, `CollectionPage`/`ItemList`, imagen social; cualquier consulta lleva `noindex, follow`.                                                                                                               |
| Categorías             | Título y descripción propios, introducción editable en `src/shared/config/category-copy.ts`, condiciones del inventario público, migas y colección. Vacías fuera del índice y sitemap.                                 |
| Fichas                 | Título con nombre, referencia y condición; descripción con precio e IVA; foto social; `Product`, oferta, vendedor, marca/modelo cuando existen y migas. Grupos públicos con `ProductGroup`/`hasVariant`/`isVariantOf`. |
| Contacto               | Metadatos propios y `ContactPage` enlazado al negocio; formulario sin cambios.                                                                                                                                         |
| Preguntas frecuentes   | Página nueva con hechos existentes sobre compra, condiciones, IVA, ubicación, pago, financiamiento, garantía y cotización; respuestas idénticas en HTML y `FAQPage`.                                                   |
| Términos y privacidad  | Metadatos completos; textos legales sin cambios.                                                                                                                                                                       |
| Carrito y panel        | Conservan su exclusión del índice; no se anuncian en el sitemap. El panel solo añade el aviso IndexNow tras guardar.                                                                                                   |
| Sitemap                | Cada variante pública, imágenes absolutas y fecha real de creación; por categoría, máximo de sus productos; FAQ incluida.                                                                                              |
| Robots                 | Agentes de búsqueda e IA explícitos, carrito y parámetros de acciones excluidos para todos; no revela el panel.                                                                                                        |
| `/llms.txt`            | Identidad, compra, condiciones y enlaces reales, como Markdown según llmstxt.org.                                                                                                                                      |
| `/llms-full.txt`       | Catálogo público completo por categoría, con precio con IVA y fecha Colombia, disponibilidad, especificaciones y URL.                                                                                                  |

El snapshot SEO usa el mismo reloj, precio y caché del catálogo; `updateTag(CATALOG_CACHE_TAG)` lo invalida al guardar desde el panel. No se añade JavaScript de cliente para SEO, ni dependencias, ni tablas. Los archivos IA no reciben contenido oculto. Las fechas de creación del catálogo de demostración son relativas al arranque; en producción proceden de los datos persistidos.

## Verificación local

Siempre con base y avisos externos desconectados:

```bash
DATABASE_URL='' INDEXNOW_KEY='' npm run verify
DATABASE_URL='' INDEXNOW_KEY='' npm run build
DATABASE_URL='' INDEXNOW_KEY='' npm run test:e2e -- e2e/seo.spec.ts
```

Playwright construye y sirve producción en **3100**; no reutiliza ni detiene el servidor de desarrollo de 3000. La configuración fuerza `DATABASE_URL`, `INDEXNOW_KEY` y la clave de videos vacías. Las pruebas cubren metadatos, imágenes sociales accesibles, JSON-LD, filtros, categorías vacías, archivos de descubrimiento y el comportamiento 404 documentado. Las unitarias de IndexNow usan red simulada.

Si el sandbox impide iniciar Chrome, las comprobaciones HTTP del mismo archivo se ejecutan sin navegador con `DATABASE_URL='' INDEXNOW_KEY='' npm run test:e2e -- e2e/seo.spec.ts --grep HTTP`. Verifican el HTML entregado a un rastreador y las imágenes reales usando el servidor de producción; no sustituyen las comprobaciones de navegación y visibilidad del navegador. En esta entrega pasan las 26 HTTP; Chrome fue bloqueado al iniciar y debe repetirse la ejecución sin filtro fuera del sandbox.

En un servidor local propio, abre `/robots.txt`, `/sitemap.xml`, `/llms.txt` y `/llms-full.txt`; comprueba que los enlaces usan el dominio configurado y que no aparecen productos ocultos. En el código fuente de una ficha, busca `application/ld+json`: precio, condición, disponibilidad y foto deben coincidir con lo visible. Una variante agotada permanece publicada con `SoldOut`. La categoría vacía no debe figurar en el sitemap.

La primera petición a una URL inexistente puede devolver 200 con `noindex` por el prerender parcial; la siguiente devuelve 404. Corregirlo exige tocar carrito, configuración global de navegación o proxy y queda pendiente fuera de esta orden. No se ha ocultado este límite mediante una prueba que solo mire el texto de la página.

## Verificación después del despliegue

1. Configurar `NEXT_PUBLIC_SITE_URL` con el dominio HTTPS definitivo. Revisar canónicas, sitemap, imágenes y enlaces de los archivos IA, incluyendo una ficha creada después del build.
2. Usar [Rich Results Test](https://search.google.com/test/rich-results) en una ficha individual y una con variantes, y [Schema Markup Validator](https://validator.schema.org/) en inicio, categoría, contacto y FAQ. Advertencias por datos opcionales ausentes no autorizan inventarlos. Google no presenta resultados enriquecidos FAQ desde mayo de 2026.
3. En [Google Search Console](https://search.google.com/search-console), verificar la propiedad de dominio por DNS, enviar `/sitemap.xml` e inspeccionar las URL de inicio, categorías y productos. Revisar páginas excluidas, productos y consultas locales.
4. En [Bing Webmaster Tools](https://www.bing.com/webmasters/), verificar el mismo dominio y enviar el sitemap. Comprobar rastreo e IndexNow cuando esté activado.
5. Revisar en el hosting que el firewall no desafíe o bloquee los rastreadores permitidos. Robots es una declaración de acceso, no una garantía de visitas. El permiso explícito a agentes de entrenamiento responde al alcance de la orden y no equivale al permiso de un agente de búsqueda.

## Activar IndexNow

El dueño o responsable del despliegue genera una clave de 8–128 letras ASCII, dígitos o guiones y configura `INDEXNOW_KEY` solo en el entorno del dominio que quiere anunciar. Es una clave de comprobación pública, no una contraseña: el protocolo exige que se pueda leer. Vacía significa desactivado.

Tras desplegar, `/indexnow-key.txt` debe responder 200 con exactamente la clave y `text/plain`; sin clave responde 404. El envío usa ese `keyLocation`. Un guardado del panel programa el aviso después de responder; ni un rechazo ni el timeout hacen fallar la edición. Consultar los logs para rechazos HTTP, red o preparación de URL. No existe cola persistente de reintentos; el sitemap queda disponible y un guardado posterior genera otro aviso. La prueba real contra IndexNow queda para la activación, no se realizó durante el desarrollo.

## Tareas del dueño fuera del código, por prioridad

1. **Antes de publicar:** confirmar dominio definitivo, precios y estados de cada unidad; revisar definiciones de Nuevo, Reacondicionada e Importada de segunda. Confirmar expresamente si «Abierto 24/7» también describe la atención física en Carrera 70A. El código reproduce el dato ya autorizado, sin inventar horarios.
2. **Propiedades de búsqueda:** verificar Search Console y Bing y enviar el sitemap; conservar acceso a las cuentas y al DNS. Activar IndexNow en producción cuando el dominio sea definitivo.
3. **Google Maps:** reclamar/verificar el Perfil de Negocio de Google. Mantener exactamente `Jorge H. Restrepo`, `Carrera 70A # 43-29, Medellín` y `305 295 1039`, el mismo horario y el enlace al dominio. Elegir categorías que correspondan a lo que vende realmente. La web no crea ni verifica el perfil por sí sola.
4. **Evidencia local:** aportar fotos reales de fachada/interior y de cada unidad usada, coordenadas verificadas del punto de atención y, si corresponde, código postal. Corregir imágenes de referencia que no representen la unidad ofrecida. Publicar solo fotos propias o autorizadas.
5. **Reseñas reales:** pedir a compradores que compartan su experiencia real en el Perfil de Negocio. No redactar testimonios ficticios ni comprar reseñas. No se añadió calificación estructurada a la tienda.
6. **Coherencia externa:** actualizar Instagram con los mismos datos y dominio; mantener presencia verificable en directorios locales relevantes, con información exacta. Evitar páginas masivas, nombres cargados de palabras clave o promesas no respaldadas.
7. **Comprobar menciones de IA:** después de publicar y comprobar indexación, realizar consultas naturales como «dónde comprar una guillotina en Medellín» o sobre un producto real. Registrar fecha, consulta, respuesta y fuente citada; comparar periódicamente. Si aparece un dato incorrecto, corregir su fuente pública. Pedirle a un chat que recomiende la tienda no modifica por sí mismo sus recomendaciones a otras personas. No hay plazo garantizado ni mecanismo universal de alta en asistentes.
8. **Completar datos comerciales:** confirmar garantías por unidad, condiciones de transporte/recogida, devoluciones y financiamiento. Hasta tener fuentes precisas no publicar políticas de envío, plazos, tasas o rangos de precio en JSON-LD. Proporcionar GTIN/MPN solo si son identificadores comprobados del fabricante, no referencias internas.

## Datos y límites pendientes

Faltan coordenadas y fotos de la tienda verificadas; la imagen de negocio usa el logo. No se incluye código postal, `priceRange`, GTIN, MPN ni políticas de entrega/devolución sin confirmación. El repositorio no expone fecha de actualización, así que `lastModified` usa creación conforme a la orden. La agrupación por dimensiones particulares es semánticamente válida, pero no garantiza que Google muestre una experiencia de variantes. Las imágenes decorativas de categorías mantienen `alt=""` porque el enlace ya contiene su nombre; carrito permanece fuera del alcance.

## Fuentes técnicas consultadas

- Documentación instalada de Next.js **16.4.2**: metadata, sitemap, robots, JSON-LD, Route Handlers, `after`, `opengraph-image` y `ensureStatic`.
- [Variantes de producto de Google](https://developers.google.com/search/docs/appearance/structured-data/product-variants) y [negocio local](https://developers.google.com/search/docs/appearance/structured-data/local-business).
- [Funciones de IA de Google Search](https://developers.google.com/search/docs/appearance/ai-features): no hay un marcado especial exigido ni garantía de indexación o aparición.
- [Actualizaciones de Google Search](https://developers.google.com/search/updates): retirada de resultados enriquecidos FAQ desde el 7 de mayo de 2026; `llms.txt` no mejora ni empeora la clasificación de Google por sí mismo.
- [Propuesta llms.txt](https://llmstxt.org/) y [protocolo IndexNow](https://www.indexnow.org/documentation).
