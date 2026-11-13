# Glosario: lenguaje del negocio ↔ código

| Negocio (español)                           | Código                                        | Dónde                                 |
| ------------------------------------------- | --------------------------------------------- | ------------------------------------- |
| Producto                                    | `Product`                                     | `catalog/domain/product.ts`           |
| Referencia (MA4000X)                        | `ProductReference`                            | `catalog/domain/identifiers.ts`       |
| Categoría                                   | `Category`                                    | `catalog/domain/category.ts`          |
| Condición                                   | `ProductCondition`                            | `catalog/domain/product-condition.ts` |
| Nuevo                                       | `new`                                         |                                       |
| Reacondicionada (antes "Como nuevo")        | `like_new`                                    |                                       |
| Importada de segunda (antes "Segunda mano") | `used`                                        |                                       |
| Rótulo y descripción de cada condición      | `CONDITION_LABELS`, `CONDITION_DESCRIPTIONS`  | `catalog/domain/product-condition.ts` |
| Estado del equipo (contador, observaciones) | `conditionNotes`                              |                                       |
| Pieza única                                 | `isUniquePiece` (condición distinta de nuevo) |                                       |
| Disponible / Agotado / Oculto               | `available` / `sold_out` / `hidden`           | `ProductStatus`                       |
| Destacado                                   | `featured`                                    |                                       |
| Oferta, promoción                           | `Promotion`                                   | `catalog/domain/promotion.ts`         |
| Precio vigente                              | `PriceQuote` (`quotePrice`)                   | `catalog/domain/pricing.ts`           |
| Acepta financiamiento                       | `financing.accepted`                          |                                       |
| Grupo de variantes                          | `VariantGroup`                                | `catalog/domain/variant-group.ts`     |
| Versión de un artículo                      | `Product.variant`                             | grupo, valores y posición             |
| Selector de versiones                       | `variantSelector`                             | función pura y DTO de la ficha        |
| Pedido (por WhatsApp, no se guarda)         | `Order`                                       | `ordering/domain/order.ts`            |
| Línea del pedido                            | `OrderLine`                                   | `ordering/domain/order-line.ts`       |
| Mensaje del pedido                          | `composeOrderMessage`                         | `ordering/domain/order-message.ts`    |
| Pesos colombianos                           | `Cop`                                         | `shared/kernel/money.ts`              |
| Fecha del calendario en Colombia            | `CalendarDate`                                | `shared/kernel/calendar-date.ts`      |
| Cotización                                  | `QuoteRequest`, `QuoteSubmission`             | `quotes/domain/quote-request.ts`      |
| Aceptación de Términos y Política           | `termsConsent`, `dataConsent`, `LegalConsent` | `quotes/domain/quote-request.ts`      |
| Versión de un documento legal               | fecha de vigencia en `STORE.legal`            | `shared/config/store.ts`              |
| Rol de la tienda en la base de datos        | `tienda_app`                                  | `supabase/migrations`                 |
| Administrador (quien entra al panel)        | `Admin`                                       | `identity/domain/admin.ts`            |
| Dueño / Desarrollador                       | `owner` / `developer` (`AdminRole`)           | `identity/domain/admin.ts`            |
| Sesión del panel                            | `SessionToken` (cookie `__Secure-jhr-panel`)  | `identity/domain/session.ts`          |
| Origen del intento (IP del cliente)         | `client` (`SignInAttempt`)                    | `identity/application/ports`          |
| Límite de intentos de ingreso               | `SIGN_IN_THROTTLE`                            | `identity/domain/sign-in-throttle.ts` |
| Cuenta de demostración del panel            | `panelDemoAccount` (`PANEL_DEMO_*`)           | `shared/infrastructure/env-schema.ts` |
| Foto del producto (`/fotos/<uuid>`)         | `ProductPhoto`, `PhotoId`, `routes.photo`     | `catalog/domain/product-photo.ts`     |
| Ruta oculta del panel                       | `PANEL_SEGMENT`, `panelRoutes`                | `shared/config/panel-routes.ts`       |
| Descuento a varios o a una categoría        | `applyBulkDiscount`                           | `catalog/application/use-cases`       |
| Video del producto                          | `ProductVideo`, `product_videos`              | `catalog/domain/product-video.ts`     |
| Hosts permitidos de videos en archivo       | `VIDEO_FILE_URL_PREFIXES`                     | `shared/config/video-hosts.ts`        |
| Categorías de la tienda (las 8)             | `STORE_CATEGORIES`                            | `catalog/infrastructure/demo`         |
| Catálogo de demostración                    | `buildDemoCatalog`                            | `catalog/infrastructure/demo`         |
| Catálogo inicial (33 productos reales)      | `supabase/seed.sql`                           | `docs/product/catalogo-inicial.md`    |

Los códigos `like_new` y `used` no cambian aunque cambie el rótulo: están en las URL (`?condicion=`), en la base y en las pruebas ([ADR-0021](../adr/0021-videos-categorias-y-condiciones.md)). El documento de requisitos del cliente conserva los nombres "Como nuevo" y "Segunda mano".
