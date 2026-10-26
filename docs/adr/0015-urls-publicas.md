# ADR-0015: Diseño de las URLs públicas

## Estado

Aceptada. Las categorías de ejemplo (`/catalogo/impresoras`) son hoy las 8 del [ADR-0021](0021-videos-categorias-y-condiciones.md) (por ejemplo `/catalogo/impresoras-y-produccion`), y el sitemap lista solo las categorías que tienen productos: una categoría vacía lleva `noindex` hasta que reciba uno.

## Fecha

2026-10-16

## Contexto

Los requisitos N1 y N2 piden que cada producto aparezca en Google y que la tienda salga al buscar "impresoras Medellín". Cambiar URLs después de publicar cuesta posicionamiento y enlaces rotos.

## Decisión

| Página            | URL                                                                     | Canónica             |
| ----------------- | ----------------------------------------------------------------------- | -------------------- |
| Inicio            | `/`                                                                     | `/`                  |
| Catálogo completo | `/catalogo`                                                             | `/catalogo`          |
| Categoría         | `/catalogo/impresoras` (título y H1 "Impresoras en Medellín")           | la misma ruta        |
| Producto          | `/producto/<nombre-y-referencia>`                                       | la misma ruta        |
| Filtros           | en la consulta: `?condicion=used&oferta=1&financiamiento=1&q=…&orden=…` | la ruta sin consulta |

- Varias categorías a la vez van en `?categoria=a,b` sobre `/catalogo`.
- El slug del producto se genera una vez (nombre + referencia) y no cambia si se edita el nombre; cambiarlo será una acción explícita del panel con redirección permanente.
- Toda URL se construye con `routes` (`src/shared/config/routes.ts`) o `catalogHref`; no se escriben a mano.
- El sitemap lista inicio, catálogo, cada categoría y cada producto.

## Alternativas consideradas

- **Categoría solo como parámetro (`/catalogo?categoria=impresoras`)**: todas las combinaciones comparten la canónica `/catalogo` y ninguna categoría queda indexada. Rechazada.
- **Producto por id (`/producto/123`)**: no aporta palabras clave. Rechazada.

## Consecuencias

- Agregar una categoría crea su página sin código nuevo (`generateStaticParams` la toma de los datos).
