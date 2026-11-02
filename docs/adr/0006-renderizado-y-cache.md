# ADR-0006: Renderizado con Cache Components y caché que vence a medianoche

## Estado

Aceptada

## Fecha

2026-10-16

## Contexto

- La tienda debe cargar rápido en celulares con mala señal: lo ideal es servir HTML prearmado desde la CDN.
- Pero el precio depende del día: una oferta "hasta el 31 de octubre" debe dejar de mostrarse el 1 de noviembre en hora de Colombia, sin intervención (requisito C18).
- Next.js 16 trae por defecto Cache Components (`"use cache"`, `cacheLife`, `cacheTag`) y Partial Prefetching.

## Decisión

1. Se usa el modelo por defecto de Next.js 16: `cacheComponents: true` y `partialPrefetching: true`.
2. La caché vive en la capa de framework (`src/server/catalog-queries.ts`), no en los casos de uso.
3. La vida en caché del catálogo la calcula `catalogCacheLifetime(now)` (`src/server/cache-lifetime.ts`):
   - se revalida cada 15 minutos y **nunca después de la medianoche de Colombia** (`revalidate` se acorta al acercarse la medianoche);
   - `expire` tiene un piso de 5 minutos, porque Next.js deja fuera del prerender cualquier caché con `expire` menor y eso rompía la compilación entre las 23:55 y las 24:00 (defecto encontrado en la auditoría y corregido);
   - una prueba recorre los 86.400 segundos del día y verifica esas reglas.
     Consecuencia aceptada: un precio de oferta vencido puede mostrarse como máximo 5 minutos después de medianoche. El cobro nunca usa la caché (ADR-0012).
4. Todo lo de la caché lleva la etiqueta `catalog`. Las Server Actions del panel llamarán `updateTag("catalog")` al guardar, para que la siguiente visita ya vea el cambio. `revalidateTag` serviría una copia vieja una vez más (por ejemplo, una pieza única recién agotada).
5. Lo que depende de la URL (`searchParams`, `params`) se lee dentro de `<Suspense>` para conservar el armazón estático.
6. `generateStaticParams` nunca devuelve una lista vacía (Next.js lo exige con Cache Components): si no hay datos, devuelve un valor de relleno que termina en `notFound()`.

## Alternativas consideradas

- **Modelo anterior (`revalidate` por ruta)**: sigue disponible, pero Next.js lo dejará atrás y no permite ajustar la vida en caché según la hora. Rechazada.
- **Todo dinámico (sin caché)**: precios siempre exactos, pero cada visita espera al servidor. Rechazada por el rendimiento móvil.
- **Caché fija de una hora**: una oferta vencida podría verse hasta una hora después de medianoche (o más con poco tráfico). Rechazada.

## Consecuencias

- Inicio y fichas se prerenderizan completas. En catálogo y categorías se prerenderizan el encabezado, el título y las migas; los productos dependen de la URL (filtros) y llegan en la misma respuesta, con un esqueleto mientras tanto. Se descartó usar la lista sin filtros como respaldo: en una URL filtrada mostraba por un instante productos que no correspondían.
- Lo que se resuelve dentro de `<Suspense>` (también en páginas prerenderizadas) React lo inserta con un script en línea. Con señal lenta funciona, porque ese script viene en el mismo HTML. Sin JavaScript no se ve: se acepta, porque los buscadores reciben la página completa (Next.js los detecta y les sirve el HTML final) y casi ninguna persona navega sin JavaScript. Si alguien pulsa "Pedir" antes de que cargue la aplicación, el formulario se envía de forma nativa y funciona (prueba de extremo a extremo con los paquetes bloqueados).
- Compilar requiere acceso a los datos (hoy en memoria; con base de datos, el build necesitará conexión).
- Cada búsqueda distinta crea su propia entrada de caché. Si se pasa a `"use cache: remote"` (que cobra por entrada), conviene cachear una sola foto del catálogo y filtrar en cada petición.
- La primera visita a una ficha o categoría inexistente responde 200 (el armazón ya se envió) con `noindex` y la página de no encontrado, también a los buscadores; desde la segunda visita, ya con el resultado en la caché ISR, responde 404 a todos. Se comprobó con un navegador y con el agente de Googlebot sobre la compilación de producción, y la prueba de extremo a extremo lo verifica. La protección contra URLs inventadas en masa está en ADR-0013.
- El caché en memoria de Next.js no se comparte entre instancias serverless; si el tráfico crece se evaluará `"use cache: remote"`.
- Usar `new Date()` fuera de un ámbito con caché rompe el prerender: la hora siempre se lee a través del contenedor, dentro de funciones con `"use cache"` o en acciones del servidor.

## Historial

- 2026-10-16: versión inicial.
- 2026-10-18: se corrigió lo que pasa con una URL inexistente: la primera visita responde 200 con `noindex` también a los buscadores (antes decía 404 a los buscadores) y las siguientes, 404. El carrito y el enlace de búsqueda por WhatsApp dejaron de usar `"use cache"`: la clave venía de la cookie o del texto que escribe el visitante (ADR-0017).
- 2026-11-02: la ficha deja de leer el `slug` dentro de `<Suspense>` (excepción al punto 5, [ADR-0022](0022-rendimiento-de-carga.md)): como todas las fichas públicas se prerenderizan con `generateStaticParams`, el producto va en el HTML inicial. Dentro de un límite, React lo mandaba aparte y lo mostraba hasta 300 ms después del armazón. Catálogo y categorías siguen igual (dependen de `searchParams`).
- 2026-10-16: tras las auditorías se corrigió la vida en caché cerca de medianoche (piso de 5 minutos para `expire`; antes la compilación fallaba entre las 23:55 y las 24:00), se cambió `revalidateTag` por `updateTag` para el panel y se documentó el comportamiento sin JavaScript y el respaldo de catálogo y categorías.
