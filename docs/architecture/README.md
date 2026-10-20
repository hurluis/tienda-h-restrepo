# Arquitectura

Guía para entender, mantener y ampliar la tienda. Las razones de cada decisión están en [`docs/adr`](../adr).

## Resumen en una frase

Un solo despliegue de Next.js organizado en **módulos de negocio** (catálogo, pedidos y los que vengan). Cada módulo sigue **Clean Architecture**: las reglas de negocio no conocen React, Next.js, la base de datos ni WhatsApp. Esas piezas se conectan desde afuera, y una herramienta verifica en cada cambio que nadie rompa esa dirección.

## Capas

```mermaid
flowchart TB
  subgraph web["Web (Next.js)"]
    app["src/app<br/>rutas, layouts, metadatos"]
    server["src/server<br/>composición, caché, Server Actions"]
  end
  subgraph modulo["Cada módulo: src/modules/&lt;nombre&gt;"]
    presentation["presentation<br/>componentes React, URL"]
    infrastructure["infrastructure<br/>adaptadores: memoria, BD, WhatsApp"]
    application["application<br/>casos de uso, puertos, DTO"]
    domain["domain<br/>entidades y reglas puras"]
  end
  kernel["src/shared/kernel<br/>pesos, fechas de Colombia, Result"]

  app --> server
  app --> presentation
  server --> infrastructure
  server --> application
  presentation --> application
  presentation --> domain
  infrastructure --> application
  application --> domain
  domain --> kernel
  presentation --> kernel
```

Las flechas son importaciones permitidas y siempre apuntan hacia adentro. Las reglas exactas están en [`.dependency-cruiser.cjs`](../../.dependency-cruiser.cjs) y se verifican con `npm run arch` ([ADR-0004](../adr/0004-reglas-de-dependencia-automaticas.md)).

| Carpeta                        | Responsabilidad                                                                                                | No debe                                                   |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `src/shared/kernel`            | Tipos y funciones universales del negocio: `Cop`, `CalendarDate`, `Result`, formato es-CO                      | Importar paquetes npm, módulos o frameworks               |
| `src/modules/*/domain`         | Entidades, objetos de valor, reglas (precio vigente, piezas únicas, estados del pedido)                        | Conocer casos de uso, bases de datos, React o Next        |
| `src/modules/*/application`    | Casos de uso (un archivo por operación), puertos (interfaces que la infraestructura implementa), DTO de salida | Instanciar adaptadores o leer variables de entorno        |
| `src/modules/*/infrastructure` | Implementaciones de los puertos; adaptadores hacia otros módulos                                               | Conocer la web o la presentación                          |
| `src/modules/*/presentation`   | Componentes del módulo, traducción URL ↔ consulta, textos de error                                             | Crear adaptadores, leer el entorno, importar `src/server` |
| `src/modules/*/testing`        | Constructores de datos y dobles de prueba                                                                      | Usarse desde código de producción                         |
| `src/modules/*/index.ts`       | API pública del módulo: lo único que otros módulos pueden importar                                             | Exportar infraestructura                                  |
| `src/shared/ui`                | Kit de interfaz sin negocio: botones, insignias, iconos, logo, tokens                                          | Conocer módulos o el entorno                              |
| `src/shared/config`            | Datos fijos del negocio y rutas públicas                                                                       | Leer el entorno                                           |
| `src/shared/infrastructure`    | Adaptadores comunes: reloj del sistema, variables de entorno validadas                                         | Conocer módulos                                           |
| `src/server`                   | Raíz de composición (`container.ts`), lecturas en caché, Server Actions                                        | Importar rutas de `src/app`                               |
| `src/app`                      | Rutas, layouts, metadatos, sitemap; compone presentación con lecturas de `src/server`                          | Importar dominio, casos de uso o adaptadores directamente |

## Recorrido de una petición

### Rutas públicas

`/`, `/catalogo`, `/catalogo/<categoria>`, `/producto/<slug>`, `/carrito` (no indexable, lee la cookie del carrito), `/contacto`, `/terminos`, `/privacidad`, `/sitemap.xml`, `/robots.txt`. Los filtros van en la consulta. Detalle: [ADR-0015](../adr/0015-urls-publicas.md) y [ADR-0017](../adr/0017-carrito-en-cookie.md).

La primera visita muestra el aviso de aceptación de los Términos y la Política de privacidad (`src/app/(store)/_components/legal-consent.tsx`): solo existe en el navegador, después de hidratar, así que el HTML del servidor es la página completa. La aceptación queda en la cookie `aceptacion_legal` con la versión (fecha de vigencia de `STORE.legal`) de cada documento.

### Ver una ficha de producto

1. `src/app/(store)/producto/[slug]/page.tsx` recibe la URL y, dentro de `<Suspense>`, llama `getProductDetail(slug)`.
2. `src/server/catalog-queries.ts` busca en la caché de Next.js (`"use cache"`). Si no está, pide al contenedor el caso de uso.
3. `src/server/container.ts` ya conectó `makeGetProductDetail` con el repositorio de PostgreSQL (o el de memoria si no hay `DATABASE_URL`) y el reloj del sistema.
4. El caso de uso (`modules/catalog/application/use-cases/get-product-detail.ts`) lee el producto por el puerto `ProductRepository`, aplica las reglas del dominio (visibilidad, precio vigente con `quotePrice`, alternativas por condición) y devuelve un `ProductDetailDto` plano.
5. La página entrega el DTO al componente `ProductDetail` de `modules/catalog/presentation`, que lo pinta.

### Pedir por WhatsApp

1. El panel de compra de la ficha (`PurchasePanel`) o el botón del destacado (`WhatsAppOrderForm`), ambos Client Components, envían `productId` y `quantity` a la Server Action que les pasó la página.
2. `src/server/actions/order-actions.ts` valida la entrada con zod y llama `placeWhatsAppOrder`.
3. El caso de uso pide al catálogo el precio vigente a través del puerto `OrderableProducts`. El adaptador `catalog-orderable-products.ts` traduce el contrato del catálogo al modelo de pedidos.
4. El dominio arma las líneas, valida cantidades, calcula el total y compone el mensaje con el número de pedido.
5. El pedido se guarda como pendiente (puerto `OrderRepository`), el puerto `CustomerChat` arma el enlace de WhatsApp y la acción redirige.

Detalle del flujo y de los estados del pedido: [whatsapp.md](whatsapp.md).

## Base de datos

PostgreSQL en Supabase, esquema `tienda`, con el rol `tienda_app` de mínimo privilegio ([ADR-0018](../adr/0018-postgresql-en-supabase.md)).

- Migraciones: `supabase/migrations/<versión>_<nombre>.sql`, con la misma versión que registra Supabase. Cada tabla nueva: RLS activa, `revoke` a `anon` y `authenticated`, y a `tienda_app` solo lo que necesita, con su política.
- Catálogo de ejemplo: `supabase/seed.sql` (una sola vez, sobre un catálogo vacío).
- Cliente: `src/shared/infrastructure/database.ts`; solo `src/server/container.ts` lo crea. Las escrituras atómicas van en una sola sentencia (no `sql.begin`).
- Adaptadores: `modules/<m>/infrastructure/postgres-*.ts`, probados con los mismos contratos que la memoria (`npm run test:integration`).

## ¿Dónde va esto?

| Necesito…                                                             | Va en                                                                                           |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Una regla de negocio nueva ("un usado no puede tener financiamiento") | `modules/<m>/domain`, con su prueba                                                             |
| Una operación nueva ("marcar agotado")                                | Un caso de uso en `modules/<m>/application/use-cases/` + conexión en `src/server/container.ts`  |
| Leer o guardar en un sistema externo                                  | Un puerto en `application/ports` + un adaptador en `infrastructure`                             |
| Una tabla o columna nueva                                             | Una migración en `supabase/migrations` + el adaptador `postgres-*.ts` + su contrato             |
| Una pantalla nueva                                                    | Una ruta en `src/app` que compone componentes de `modules/<m>/presentation`                     |
| Un componente sin lógica de negocio (botón, insignia)                 | `src/shared/ui`                                                                                 |
| Usar datos de otro módulo                                             | Exportarlo en el `index.ts` del otro módulo y consumirlo desde un adaptador en `infrastructure` |
| Cachear una lectura                                                   | Una función con `"use cache"` en `src/server`, nunca en el caso de uso                          |
| Un texto que ve el cliente                                            | El componente o `presentation/*-message.ts`, en español                                         |

## Anatomía de un módulo

```
src/modules/catalog/
├── domain/            # producto, promoción, precio vigente, condición
│   └── index.ts
├── application/
│   ├── ports/         # ProductRepository, CategoryRepository
│   ├── use-cases/     # listCatalog, listCategories, getStorefront, getProductDetail…
│   ├── dto.ts         # lo que sale del módulo, siempre serializable
│   └── index.ts
├── infrastructure/    # repositorios en memoria y catálogo de ejemplo
├── presentation/      # ProductCard, PriceTag, ProductDetail, filtros
├── testing/           # constructores de datos, dobles y contratos
└── index.ts           # API pública del módulo
```

## Cómo agregar un módulo

Ejemplo: el panel de administración (`identity` para el ingreso, más casos de uso de escritura en `catalog`).

1. Crear `src/modules/<nombre>/{domain,application/ports,application/use-cases,infrastructure,presentation,testing}`.
2. Empezar por el dominio con pruebas (`*.test.ts` junto al archivo).
3. Definir los puertos que necesitan los casos de uso y escribir sus dobles en `testing/`.
4. Escribir los casos de uso como `make<Operación>(deps)` y probarlos con los dobles.
5. Implementar los adaptadores en `infrastructure` y hacerlos pasar la prueba de contrato del puerto.
6. Exponer en `index.ts` solo lo que otros necesitan.
7. Conectar en `src/server/container.ts` y crear las rutas en `src/app`.
8. Correr `npm run verify` y `npm run test:e2e`. Si hubo una decisión nueva, escribir su ADR.

No hace falta tocar `.dependency-cruiser.cjs`: las reglas usan patrones por carpeta.

## Convenciones

- Casos de uso: `makeX(deps)` devuelve la función `x(input)`. Dependencias explícitas, sin contenedores mágicos.
- Errores de negocio: `Result` con `code` estable (`order_line.invalid_quantity`); el texto para personas vive en presentación ([ADR-0005](../adr/0005-dominio-funcional.md)).
- Fechas del negocio: `CalendarDate` en hora de Colombia; "hoy" llega como parámetro o desde el puerto `Clock`.
- Dinero: `Cop`, entero en pesos, IVA incluido.
- Exportaciones con nombre; `export default` solo donde Next.js lo exige.
- Comentarios que explican el porqué, en español. Las simplificaciones con techo conocido se marcan con `ponytail:` y explican cuándo cambiarlas.
- Vocabulario: [glossary.md](glossary.md).
- Pruebas: [testing.md](testing.md).
