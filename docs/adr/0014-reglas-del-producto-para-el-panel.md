# ADR-0014: Reglas del producto que fija el dominio para el panel

## Estado

Aceptada

## Fecha

2026-10-16

## Contexto

La revisión de arquitectura señaló reglas que el dominio debía cerrar antes de construir el panel (requisitos A2, A7, A9, A10), porque después cambiarlas obliga a migrar datos.

## Decisión

1. **Una sola puerta para las promociones.** `validatePromotion` aplica a toda promoción guardada, venga del panel, de la base de datos o de la semilla: precio mayor que 0, menor que el normal, descuento de máximo 90 % (también para el precio final, para frenar errores como "$ 1") y fecha de inicio no posterior a la de fin. `createProduct` la usa; `createPromotion` agrega que no se cree una oferta ya vencida.
2. **Bajar el precio normal por debajo de la oferta se rechaza** con el código `promotion.not_a_discount`. El panel debe mostrar el motivo y ofrecer quitar o ajustar la oferta; nunca anularla en silencio.
3. **Porcentajes enteros y redondeo exacto.** El descuento por porcentaje se calcula con aritmética entera y se redondea a la centena con la mitad hacia arriba (289.000 al 15 % = 245.700). La vista previa del panel debe usar la misma función para coincidir con lo que se guarda.
4. **El destacado guarda desde cuándo** (`featured.since`). Si hay varios vigentes, el inicio muestra el último que se destacó, no el producto más nuevo. El caso de uso "destacar" del panel pondrá `since` en hoy.
5. **La referencia sigue siendo obligatoria en el modelo**, aunque A2 la deja opcional para el dueño: el caso de uso de crear producto la generará si llega vacía (prefijo de categoría + consecutivo). La necesitan el mensaje de WhatsApp (2.3), los datos estructurados y la búsqueda.
6. **Los códigos de error del producto son una unión cerrada** (`ProductIssueCode`), para que el panel los traduzca con un `switch` exhaustivo, igual que `orderErrorMessage`.

## Alternativas consideradas

- **Guardar el porcentaje en vez del precio final**: el precio de la oferta cambiaría solo al editar el precio normal, sin que el dueño lo vea. Rechazada; el modelo de datos de los requisitos guarda el precio final (`precio_promo_cop`).
- **Referencia opcional en el dominio (`null`)**: obliga a cada consumidor a manejar su ausencia. Rechazada.

## Consecuencias

- Datos viejos inválidos en la base de datos fallarán al leerse con `createProduct`; la migración debe validarlos.
- `quotePrice` conserva una defensa: si un dato guardado quedara inválido, nunca cobra más que el precio normal.
