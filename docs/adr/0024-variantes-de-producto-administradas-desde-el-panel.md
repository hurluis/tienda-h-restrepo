# ADR-0024: Variantes de producto administradas desde el panel

## Estado

Aceptada. Reemplaza la agrupación automática por clave de modelo y las alternativas por condición descritas en la arquitectura y el diseño anteriores. Complementa los ADR-0014, 0015, 0018, 0020 y 0021.

## Fecha

2026-11-13

## Contexto

El dueño necesita reunir versiones del mismo artículo por tamaño, capacidad, color o condición y decidir sus grupos desde el panel. Una clave de modelo escrita a mano y un selector limitado a la condición no expresan esa decisión.

## Decisión

- Cada variante es un producto completo, con id, referencia, slug, precio, fotos, videos y especificaciones propios. El grupo tiene nombre interno y de una a tres dimensiones ordenadas. No hay agrupación automática por nombre, referencia ni categoría.
- La pertenencia guarda grupo, valores exactos de sus dimensiones y posición. No admite dos productos con la misma combinación. La primera posición representa el grupo en el catálogo, después de aplicar los filtros; los conteos cuentan grupos. Los productos sin grupo conservan su comportamiento. «Más opciones» indica más de una variante pública, incluidas las agotadas.
- El selector puro recorre las variantes por posición. Solo ofrece valores que tengan una variante disponible; conserva siempre la variante actual, aunque esté agotada. Los productos ocultos quedan fuera. Para navegar elige el producto que coincida en más dimensiones con el actual y desempata por posición. La disponibilidad restringe los destinos a los que realmente se ofrecen.
- La ficha muestra una fila por dimensión debajo del precio. Los botones son enlaces a `routes.product(slug)`, prerenderizados y funcionales sin JavaScript. La selección lleva `aria-current`; la actual agotada lleva el texto «Agotado». Las filas se ajustan al ancho sin desplazamiento horizontal a 320 px y mantienen 44 px táctiles.
- El panel crea, edita y borra grupos, modifica dimensiones con valores de todos sus miembros, cambia el orden y separa productos sin borrarlos. El editor une productos y crea otra variante copiando los datos del producto, con referencia y slug nuevos, sin oferta ni destacado.
- Los casos de uso validan reglas puras. Los adaptadores guardan el grupo y sus miembros de manera atómica. Las acciones comprueban la sesión e invalidan `CATALOG_CACHE_TAG`. PostgreSQL vuelve a comprobarla mediante `tienda.require_admin` dentro de funciones `security definer`; `tienda_app` solo tiene lectura directa de los grupos.
- Inicio, carrito, pedido y mensaje de WhatsApp, cotizaciones, sesiones, CSP, videos y datos estructurados mantienen sus contratos. Cada variante conserva su URL y su entrada en el sitemap.

## Migración y compatibilidad

La migración nueva convierte las claves históricas repetidas en grupos con dimensión «Condición» y los rótulos que ve el cliente: Nuevo / Reacondicionada / Importada de segunda. El dueño puede renombrar sus valores en el panel. Si una clave tiene condiciones repetidas, la migración falla sin consolidar ni eliminar productos: hay que resolver esa ambigüedad antes de aplicarla. La columna histórica `model_key` permanece sin uso por la aplicación; no se cambian migraciones ya aplicadas.

La migración no se aplica a producción durante este encargo. Debe aplicarse antes de desplegar el código que consulta las nuevas columnas y tablas; no se vuelve a ejecutar la semilla para migrar.

## Alternativas consideradas

- **Un producto con opciones que cambian precio y stock:** exigiría cambiar la identidad que usan el carrito, el pedido y la ficha, además de introducir otro nivel de precio e inventario. Se descarta para conservar productos completos y sus URL.
- **Inferir grupos desde nombres o referencias:** puede unir artículos distintos y no deja el control al administrador. Se descarta.
- **Cambiar datos en el navegador sin navegar:** duplicaría estado y lógica de ficha y dejaría la URL sin identificar la versión. Se descarta a favor de enlaces normales con la caché existente.
- **Mostrar opciones que solo llevan a agotados:** contradice la precisión del dueño. Se ocultan, conservando únicamente la actual cuando está agotada.

## Consecuencias

El administrador debe mantener coherentes los valores del grupo cuando cambia sus dimensiones. Separar o borrar un grupo conserva los productos. Las agrupaciones solo cambian la lista del catálogo y el selector; un enlace directo a cualquier producto público sigue funcionando. Dos administradores pueden competir al guardar: las restricciones de la base son la última defensa frente a combinaciones repetidas.
