# ADR-0008: Persistencia detrás de puertos; memoria hoy, PostgreSQL después

## Estado

Aceptada. La parte de PostgreSQL se concretó en el [ADR-0018](0018-postgresql-en-supabase.md). El puerto `OrderRepository` se eliminó con el [ADR-0019](0019-pedidos-solo-por-whatsapp.md): los pedidos ya no se guardan. Las fotos y la autenticación del panel no usan el almacenamiento ni la autenticación de Supabase, sino PostgreSQL detrás de puertos ([ADR-0020](0020-panel-de-administracion.md)). El catálogo de ejemplo de 30 productos que cargaban los adaptadores en memoria ya no existe: en la base lo reemplaza el catálogo real inicial y en memoria, un catálogo de demostración pequeño y ficticio ([ADR-0021](0021-videos-categorias-y-condiciones.md)).

## Fecha

2026-10-16

## Contexto

Los requisitos (sección 4) definen tablas para productos, imágenes, categorías, pedidos y usuarios del panel. En esta primera etapa el foco es la arquitectura; la base de datos se conectará en una fase propia.

## Decisión

- Los casos de uso dependen de puertos (`ProductRepository`, `CategoryRepository`, `OrderRepository`), nunca de una base de datos concreta.
- Hoy los implementan adaptadores en memoria cargados con el catálogo de ejemplo del prototipo (30 productos), validado con las mismas reglas del dominio.
- Cada puerto tiene una prueba de contrato (`*.contract.ts`) que deberá pasar cualquier implementación futura.
- La implementación recomendada para producción es PostgreSQL gestionado (Supabase: base de datos, almacenamiento de imágenes y autenticación del panel). Se confirmará en un ADR propio al implementarla.

## Alternativas consideradas

- **Conectar la base de datos desde el inicio**: mezcla dos decisiones grandes en una etapa y obliga a tener credenciales para trabajar en la interfaz. Rechazada para esta etapa.
- **Shopify o similar**: el documento de requisitos lo descarta para ~40 productos y pedidos por WhatsApp (sección 7).

## Consecuencias

- Los pedidos en memoria se pierden al reiniciar y no se comparten entre instancias: **no es apto para producción**. Desde el ADR-0018, en producción `DATABASE_URL` es obligatoria y la memoria queda para pruebas y desarrollo sin base de datos.
- Al conectar la base de datos: crear los adaptadores en `modules/*/infrastructure`, hacerlos pasar las pruebas de contrato y cambiar solo `src/server/container.ts`.
