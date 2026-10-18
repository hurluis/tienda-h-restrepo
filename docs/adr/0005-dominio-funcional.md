# ADR-0005: Dominio con datos inmutables, funciones puras y Result

## Estado

Aceptada

## Fecha

2026-10-16

## Contexto

El dominio debe ser fácil de probar y sus datos deben poder viajar por la caché de Next.js y del servidor al navegador, que solo aceptan valores serializables.

## Decisión

- Las entidades son tipos `readonly` de datos planos; las reglas son funciones puras (`quotePrice(product, today)`, `placeOrder(input)`).
- Las invariantes se validan en constructores con nombre (`createProduct`, `createPromotion`, `createOrderLine`) que devuelven `Result<T, Error>`.
- Los errores de negocio esperados se devuelven como `err({ code })` con un código estable; las excepciones quedan para defectos de programación o fallas de infraestructura.
- Los valores con reglas (pesos, fechas de calendario, referencias, slugs) usan tipos "marcados" (`Cop`, `CalendarDate`, `ProductReference`) que solo se obtienen validando.
- "Hoy" siempre entra como parámetro; el reloj es un puerto (`Clock`).

## Alternativas consideradas

- **Clases con métodos (estilo DDD clásico)**: encapsulan bien, pero no se serializan, complican la caché y el paso a Client Components. Rechazada.
- **Excepciones para todo error de negocio**: el tipo de la función no muestra qué puede fallar. Rechazada.
- **Librerías funcionales (fp-ts, Effect)**: potentes, pero suben mucho la curva de entrada para un equipo pequeño. Rechazada; `Result` propio son 15 líneas.

## Consecuencias

- Las pruebas del dominio son tablas de entradas y salidas, sin dobles de prueba.
- Los códigos de error (`promotion.not_a_discount`) se traducen a texto en la capa de presentación (`order-error-message.ts`).
