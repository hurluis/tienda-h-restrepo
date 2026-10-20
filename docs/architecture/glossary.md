# Glosario: lenguaje del negocio ↔ código

| Negocio (español)                           | Código                                        | Dónde                                 |
| ------------------------------------------- | --------------------------------------------- | ------------------------------------- |
| Producto                                    | `Product`                                     | `catalog/domain/product.ts`           |
| Referencia (MF-4501-CN)                     | `ProductReference`                            | `catalog/domain/identifiers.ts`       |
| Categoría                                   | `Category`                                    | `catalog/domain/category.ts`          |
| Condición                                   | `ProductCondition`                            | `catalog/domain/product-condition.ts` |
| Nuevo                                       | `new`                                         |                                       |
| Como nuevo (reacondicionado)                | `like_new`                                    |                                       |
| Segunda mano                                | `used`                                        |                                       |
| Estado del equipo (contador, observaciones) | `conditionNotes`                              |                                       |
| Pieza única                                 | `isUniquePiece` (condición distinta de nuevo) |                                       |
| Disponible / Agotado / Oculto               | `available` / `sold_out` / `hidden`           | `ProductStatus`                       |
| Destacado                                   | `featured`                                    |                                       |
| Oferta, promoción                           | `Promotion`                                   | `catalog/domain/promotion.ts`         |
| Precio vigente                              | `PriceQuote` (`quotePrice`)                   | `catalog/domain/pricing.ts`           |
| Acepta financiamiento                       | `financing.accepted`                          |                                       |
| Mismo modelo en otra condición              | `modelKey`, `alternatives`                    |                                       |
| Pedido                                      | `Order`                                       | `ordering/domain/order.ts`            |
| Número de pedido (P-000143)                 | `OrderNumber`                                 | `ordering/domain/order-number.ts`     |
| Línea del pedido                            | `OrderLine`                                   | `ordering/domain/order-line.ts`       |
| Pendiente / Atendido / Cancelado            | `pending` / `attended` / `cancelled`          | `OrderStatus`                         |
| Canal (WhatsApp, en línea)                  | `SalesChannel` (`whatsapp`, `online`)         |                                       |
| Pesos colombianos                           | `Cop`                                         | `shared/kernel/money.ts`              |
| Fecha del calendario en Colombia            | `CalendarDate`                                | `shared/kernel/calendar-date.ts`      |
| Cotización                                  | `QuoteRequest`, `QuoteSubmission`             | `quotes/domain/quote-request.ts`      |
| Aceptación de Términos y Política           | `termsConsent`, `dataConsent`, `LegalConsent` | `quotes/domain/quote-request.ts`      |
| Versión de un documento legal               | fecha de vigencia en `STORE.legal`            | `shared/config/store.ts`              |
| Rol de la tienda en la base de datos        | `tienda_app`                                  | `supabase/migrations`                 |
