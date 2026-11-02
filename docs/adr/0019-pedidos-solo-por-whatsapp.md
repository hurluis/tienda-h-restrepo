# ADR-0019: Los pedidos salen por WhatsApp y no se guardan

## Estado

Aceptada. Reemplaza los puntos 2 y 3 del [ADR-0012](0012-precio-en-servidor-y-pedido-registrado.md) y el registro de pedidos del [ADR-0018](0018-postgresql-en-supabase.md).

## Fecha

2026-10-20

## Contexto

- El ADR-0012 registraba cada pedido como "pendiente" antes de abrir WhatsApp, con número propio (`P-000143`), para el historial del panel (requisito A8). El ADR-0018 lo llevó a PostgreSQL (`orders`, `order_lines`, secuencia).
- El dueño decidió que por ahora no necesita recibir pedidos en la base de datos: todos llegan a su WhatsApp con el mensaje completo y ahí los atiende.
- Guardar pedidos que nadie mira tiene costos reales: datos que cuidar, un endpoint público que escribe en la base (el ADR-0013 exigía límite por IP, deduplicación y una función `place_order` antes de recibir pedidos reales) y un número que obliga a un historial en el panel.

## Decisión

1. El pedido no se registra. El caso de uso `placeWhatsAppOrder` sigue validando las líneas, pidiendo al catálogo el precio vigente de hoy (punto 1 del ADR-0012, que sigue vigente: el navegador solo envía ids y cantidades) y armando el mensaje y el enlace de WhatsApp.
2. Se eliminan el puerto `OrderRepository`, sus adaptadores (memoria y PostgreSQL) y su contrato; el número de pedido; los estados `pending`, `attended` y `cancelled`; y las tablas `orders` y `order_lines` y la secuencia `order_number_seq` (migración `20261020083200_tienda_sin_pedidos.sql`; estaban vacías).
3. El mensaje empieza con "Hola, vengo de la página web de Jorge H. Restrepo y quiero hacer este pedido:" y conserva, por producto, nombre, referencia, condición, cantidad, precio aplicado y financiamiento (sección 2.3). Sin el enlace de la ficha desde el 2026-11-02 (ver historial).
4. Quedan fuera de alcance el historial de pedidos del panel (A8) y la sugerencia de agotar una pieza única al atender su pedido (parte de C15): el dueño marca agotado desde el panel.

## Alternativas consideradas

- **Mantener el registro sin mostrarlo**: guarda datos y abre un endpoint de escritura sin ningún uso. Rechazada.
- **Guardar solo un contador de pedidos**: útil para métricas, pero mide clics, no ventas (WhatsApp no confirma el envío). Se puede agregar después con una analítica que no guarde datos del pedido.

## Consecuencias

- Las acciones públicas ya no escriben en la base por pedidos; la única escritura pública que queda es la cotización (ADR-0017 y ADR-0018), que conserva el límite por IP pendiente del ADR-0013.
- `tienda_app` deja de tener `INSERT` sobre pedidos (las tablas desaparecen).
- La fase 4 (pagos en línea) volverá a necesitar pedidos guardados, con `channel = "online"`, estado de pago y cliente invitado. Se diseñará entonces con su propio ADR, sin heredar el número de WhatsApp.

## Historial

- 2026-10-20: versión inicial.
- 2026-11-02: por decisión del dueño, los mensajes ya no llevan el enlace de la ficha (punto 3: el pedido conserva nombre, referencia, condición, cantidad, precio aplicado y financiamiento; la sección 2.3 de los requisitos pedía el enlace). Tampoco la pregunta por un producto agotado. La referencia identifica el producto. Se retiraron el campo `url` de `OrderableProduct` y `OrderLine`, la dependencia `productUrl` del adaptador `catalog-orderable-products.ts` y el `slug` de `OrderableProductDto`, que solo servían para armar ese enlace. Formato: [whatsapp.md](../architecture/whatsapp.md).
