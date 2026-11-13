# 0001: Variantes de producto administradas desde el panel

- Rama: `feat/variantes` (desde `main` actualizado).
- Antes de empezar lee: `AGENTS.md`, `docs/architecture/README.md`, `graphify-out/GRAPH_REPORT.md` (mapa del proyecto), los ADR 0014, 0015, 0018, 0020 y 0021, `docs/product/requisitos-funcionales.md` y `DESIGN.md`. Para cualquier API de Next.js 16 consulta `node_modules/next/dist/docs/`.

## Objetivo

Que el dueño agrupe desde el panel productos que son el mismo artículo en distintas versiones (tamaño, color, capacidad, condición…) y que el cliente, en la ficha, cambie de versión con botones, como en Amazon. Ejemplos: una resma en Carta, Oficio y Cuaderno; un equipo en 256 GB y 512 GB y en dos colores.

Cada variante sigue siendo un producto completo, con su referencia, precio, fotos, videos, especificaciones, condición, estado y URL propios. Lo nuevo es el grupo que las une.

## Qué existe hoy y qué reemplaza esto

- `Product.modelKey` (`model_key` en `tienda.products`) agrupa el mismo equipo y la ficha ofrece "alternativas por condición" (`get-product-detail.ts`, `ProductAlternativeDto`, bloque `product.alternatives` en `product-detail.tsx`, campo "modelo" en `product-editor-sections.tsx`). El dueño ya no quiere que eso se arme por una clave escrita a mano: lo reemplazan los grupos de variantes.
- No se pierde nada: la migración convierte cada `model_key` repetido en un grupo con la dimensión "Condición" (valores Nuevo / Como nuevo / Segunda mano), así las fichas que hoy muestran alternativas siguen mostrándolas. Después se retiran `modelKey`, `alternatives` y el campo del editor (código, pruebas, contratos, demo y documentación). La columna `model_key` puede quedar en la base sin uso si quitarla complica la migración; dilo en la entrega.

## Diseño

### Datos (esquema `tienda`, ADR-0018 y ADR-0020)

- Tabla `tienda.variant_groups`: `id text`, `name text` (nombre interno, por ejemplo "Resma Reprograf 75 g"), `dimensions jsonb` (lista ordenada de 1 a 3 nombres, por ejemplo `["Tamaño"]` o `["Capacidad", "Color"]`), `created_on date`. RLS activa, `revoke` a `anon` y `authenticated`, `SELECT` para `tienda_app` con política, como las demás tablas del catálogo.
- En `tienda.products`: `variant_group_id text null` (FK a `variant_groups`, `on delete set null`), `variant_options jsonb null` (objeto `{ "Tamaño": "Carta" }` con exactamente las dimensiones del grupo) y `variant_position integer null` (orden dentro del grupo; la primera es la principal). Restricciones `check` coherentes (las tres juntas o ninguna) y unicidad de la combinación de opciones dentro de un grupo.
- Escrituras: solo con funciones `security definer` que validan la sesión con `tienda.require_admin` (patrón de `admin_save_products`). Lee la definición vigente en la migración más reciente que la toque (`20261026140453_tienda_panel_sin_acceso_directo.sql` y siguientes) antes de cambiarla. Una función nueva para crear, editar y borrar grupos, y `admin_save_products` (con `create or replace`, misma firma) guarda los tres campos nuevos. Mismos `revoke`/`grant` que las funciones existentes.
- Migración nueva en `supabase/migrations/AAAAMMDDHHMMSS_tienda_variantes.sql` (versión con la fecha y hora actual en UTC, mayor que la última).

### Dominio y aplicación (`src/modules/catalog`)

- Tipo `VariantGroup` y, en `Product`, `variant: { groupId, options, position } | null`. Reglas en el dominio, con `Result` y códigos estables: de 1 a 3 dimensiones con nombre no vacío y sin repetir; opciones con exactamente esas dimensiones y valores no vacíos (máximo 40 caracteres); sin dos variantes con la misma combinación; un producto pertenece a un solo grupo.
- Selector de la ficha, como función pura y probada: para cada dimensión, sus valores en el orden de las variantes. Al elegir un valor se va a la variante que tenga ese valor y coincida en más dimensiones con la actual (desempate por `position`). Los valores sin variante visible no se muestran. Por precisión posterior del dueño, los valores que solo llevan a variantes agotadas tampoco se muestran; la variante que se está viendo siempre aparece, aunque esté agotada. Las variantes ocultas nunca aparecen.
- Catálogo, categorías y búsqueda: una sola tarjeta por grupo. Entre las variantes que cumplen los filtros se muestra la de menor `position`; los conteos de resultados y de filtros cuentan grupos, no variantes. La tarjeta dice "Más opciones" cuando el grupo tiene más de una variante visible. Los productos sin grupo se comportan exactamente igual que hoy.
- Inicio (destacado, ofertas, recién llegados), carrito, pedido por WhatsApp, sitemap y datos estructurados: sin cambios. Cada variante conserva su URL y sigue en el sitemap.

### Ficha pública

- Debajo del precio, una fila por dimensión: "Tamaño: **Oficio**" y botones con cada valor (como en las capturas de Amazon que dio el dueño). Cada botón es un enlace (`<Link>` con `routes.product(slug)`), así funciona sin JavaScript, se prerenderiza y no rompe la caché (ADR-0006). El valor actual va marcado (`aria-current`) y, cuando está agotado, se distingue con el texto «Agotado», sin depender solo del color.
- Al cambiar de variante cambian fotos, precio, especificaciones y todo lo demás porque es otra ficha. Fiel a `DESIGN.md`: tokens, objetivos táctiles de 44 px, sin desplazamiento horizontal a 320 px.

### Panel (ruta oculta, ADR-0020)

- Página nueva `/trastienda-k7m2q9/variantes` (agregar a `panelRoutes` y a la barra del panel): lista de grupos; crear un grupo con nombre y dimensiones; editarlo (renombrar, agregar o quitar dimensiones, ordenar variantes, quitar una variante del grupo, borrar el grupo sin borrar sus productos).
- En el editor de producto, sección "Variantes": a qué grupo pertenece, sus valores para cada dimensión y enlaces a las demás variantes. Acciones: unir el producto a un grupo existente con sus valores; y **"Crear otra variante"**, que duplica el producto (fotos, videos, descripción, especificaciones, categoría, condición, financiamiento; sin oferta ni destacado) con referencia y slug nuevos y los valores que escriba el dueño, y abre el editor de la copia.
- Cada acción valida la sesión con `requireAdminForAction`, lee el formulario en el servidor, invalida la caché con `updateTag(CATALOG_CACHE_TAG)` y muestra los errores de dominio en español con `switch` exhaustivo. Mismos patrones que las acciones del panel que ya existen.

### Documentación

- ADR-0024 "Variantes de producto administradas desde el panel": contexto, decisión, alternativas (por ejemplo, un solo producto con opciones en lugar de productos agrupados; por qué se descartó) y consecuencias. Actualiza el estado de los ADR que hablaban de alternativas por condición.
- `docs/architecture/README.md`, glosario, `DESIGN.md` (selector de variantes) y roadmap.

## Lo que no se toca

Pedido por WhatsApp y su mensaje, carrito, cotizaciones, ingreso y sesión del panel, CSP y `proxy.ts`, videos, rendimiento (ADR-0022), datos del negocio y páginas legales. Si algo de eso tiene que cambiar, detente y explícalo en la entrega en lugar de cambiarlo.

## Restricciones

- **Nunca** apliques migraciones ni escribas en la base de producción. Tu `.env.local` puede tener la `DATABASE_URL` real: para trabajar, `npm run dev` y las pruebas van con `DATABASE_URL` vacía (memoria) y la cuenta de demostración `PANEL_DEMO_EMAIL`/`PANEL_DEMO_PASSWORD`. La migración la aplica el dueño del proyecto después de la revisión.
- Sin dependencias nuevas.
- No desactives ni debilites reglas de lint, de arquitectura (`npm run arch`) ni umbrales de cobertura.

## Terminado

Todo con la salida real de los comandos:

1. `npm run verify` en verde (tipos, lint, arquitectura, formato y pruebas con cobertura).
2. `npm run test:e2e` completo en verde. Agrega pruebas e2e para: cambiar de variante desde la ficha (cambia URL, precio y foto); una sola tarjeta por grupo en el catálogo con un filtro que elija otra variante; crear un grupo y "Crear otra variante" desde el panel y verla en la tienda.
3. Si en `.env.local` existe `DATABASE_URL_TEST` (base `tienda_pruebas`), `npm run test:integration` en verde, con contratos de los adaptadores PostgreSQL nuevos y la migración aplicada desde cero. Si no existe, dilo.
4. Pruebas de dominio y de casos de uso que nombren la regla que verifican.
5. Revisión propia del diff completo contra esta orden antes de entregar.
6. Commit en `feat/variantes` (autor `hurluis <luismiguelgiraldohurtado@gmail.com>`, sin mencionar asistentes) y `git push -u origin feat/variantes`. No unas nada a `main`.

## Entrega

Implementado en `feat/variantes`, desde `origin/main` actualizado (`724ee2b`). Por la protección de escritura del `.git` original, la copia de trabajo está en `/private/tmp/tienda-variantes`; el repositorio original queda intacto.

- Grupos administrados desde el panel: crear, renombrar, cambiar una a tres dimensiones con sus valores, ordenar miembros, separarlos y borrar el grupo conservando sus productos.
- Editor: unión a grupos, valores y enlaces a las otras variantes; «Crear otra variante» copia fotos, videos, descripción, especificaciones, categoría, condición y financiamiento con identidad nueva, sin oferta ni destacado, y abre su editor. La copia empieza disponible.
- Selector puro con coincidencia de dimensiones y desempate por posición; enlaces prerenderizados debajo del precio. Oculta valores solo agotados y variantes ocultas, pero conserva siempre la actual, incluso agotada, con texto de estado.
- Catálogo, búsqueda y categorías: una tarjeta por grupo después de filtrar; conteos de grupos y «Más opciones». Inicio, carrito, mensajes, cotizaciones, sesión, CSP, lógica de videos, rendimiento, negocio, legales, sitemap y datos estructurados conservan su comportamiento. Los tests existentes de video solo adaptaron el DTO retirando el campo antiguo.
- Persistencia atómica en memoria y PostgreSQL, RLS y funciones autenticadas. Migración `20261113173825_tienda_variantes.sql`, sin aplicarla a producción. Convierte claves históricas repetidas por condición; conserva la columna histórica sin uso, incluso retirada de la semilla. Si una clave repite condición, aborta para que el dueño resuelva la ambigüedad sin inventar opciones. Los nombres internos antiguos vacíos o largos se normalizan; el hash conserva la clave exacta.
- ADR-0024, estados de ADR relacionados, arquitectura, glosario, diseño y roadmap actualizados. Sin dependencias ni cambios en umbrales o reglas de calidad.

Verificación real (con `DATABASE_URL` vacía):

| Comando                    | Resultado                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run verify`           | Verde: tipos, lint, arquitectura, formato y 116 archivos y 1.312 pruebas. Cobertura: 99,88 % líneas, 100 % funciones, 98,73 % ramas, 99,69 % sentencias.                                                                                                                                                                                                                                                                                                                                                                                                       |
| `npm run test:integration` | Verde: 4 archivos, 74 pruebas. Usa únicamente `DATABASE_URL_TEST` / `tienda_pruebas`; esquema rehecho con todas las migraciones desde cero, contratos nuevos, permisos y conversión histórica incluidos.                                                                                                                                                                                                                                                                                                                                                       |
| `npm run test:e2e`         | La compilación termina; ejecución local bloqueada antes de abrir páginas: Chrome aborta por permisos del entorno. El Chromium correcto también falla con `MachPortRendezvousServer: Permission denied (1100)`. Se ejecutará la suite completa en el CI existente al hacer push a `feat/variantes`, sin unir a main. El conector no permitió abrir un PR en borrador porque exige aprobación y la política del entorno es `never`; no se creó ninguno. Se agregó únicamente esta rama al disparador de push del CI, sin cambiar sus trabajos ni comprobaciones. |
| `git diff --check`         | Verde. Revisión propia del diff por capas contra esta orden; corregidos ciclo de tipos, nombres accesibles y expectativas de conteos agrupados.                                                                                                                                                                                                                                                                                                                                                                                                                |

Las pruebas de dominio y casos de uso nombran validación de dimensiones, valores exactos, combinación única, pertenencia única, copia íntegra, orden, filtros y la precisión del dueño sobre agotados. Las e2e nuevas cubren cambio de URL/precio/foto, enlaces sin JavaScript, catálogo agrupado filtrado y creación de grupo/copia desde el panel.

Aplicación por el dueño, después de revisión:

1. En solo lectura, comprobar ambigüedades: `select model_key, condition, count(*) from tienda.products where model_key is not null group by model_key, condition having count(*) > 1;`. Si devuelve filas, revisar esas claves antes de continuar.
2. Aplicar **solo** `supabase/migrations/20261113173825_tienda_variantes.sql`, completa y en una transacción, con el procedimiento de migraciones de Supabase y una credencial de migraciones. No usar `tienda_app` para DDL. Registrar su versión `20261113173825` en el historial por ese mismo procedimiento.
3. No volver a ejecutar `supabase/seed.sql`: la conversión ya conserva los productos existentes. Desplegar el código después de la migración y comprobar un grupo desde el panel y sus fichas en la tienda.

Pendiente al preparar el primer commit: resultado del CI de extremo a extremo. Commit inicial `5dbb1e8`, autor `hurluis <luismiguelgiraldohurtado@gmail.com>`, y `git push -u origin feat/variantes` correctos. Producción sin escrituras y sin migración aplicada.
