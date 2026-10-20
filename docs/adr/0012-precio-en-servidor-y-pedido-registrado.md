# ADR-0012: Precio en el servidor y pedido registrado antes de abrir WhatsApp

## Estado

Aceptada. Los puntos 2 y 3 (registrar el pedido y su número) fueron reemplazados por el [ADR-0019](0019-pedidos-solo-por-whatsapp.md): el pedido ya no se guarda. El punto 1 (precio calculado en el servidor) sigue vigente.

## Fecha

2026-10-16

## Contexto

- La sección 2.5 exige que el precio vigente se calcule en el servidor "para que nadie pueda alterarlo desde el navegador".
- La sección 4.2 exige copiar al pedido el precio realmente aplicado.
- El requisito A8 pide historial de pedidos, pero WhatsApp no avisa a la tienda si el cliente envió el mensaje.

## Decisión

1. El navegador solo envía `productId` y `quantity`. La Server Action valida la entrada con zod y el caso de uso `placeWhatsAppOrder` pide al catálogo el precio vigente de hoy.
2. El pedido se registra como **pendiente** en el momento en que el cliente pulsa el botón, con número propio (`P-000143`), y luego se redirige a WhatsApp con el mensaje.
3. El mensaje empieza con el número de pedido, para que el dueño lo encuentre en el panel y lo marque como atendido o cancelado.
4. Pedidos y catálogo se comunican por un puerto (`OrderableProducts`) y un adaptador anticorrupción.

## Alternativas consideradas

- **Armar el mensaje en el navegador**: es lo que hacía el prototipo; el precio se podía manipular y no quedaba registro confiable. Rechazada.
- **Registrar solo cuando el dueño confirme**: el historial no reflejaría la demanda real y habría que digitar cada pedido. Rechazada.
- **API de WhatsApp Business para confirmar entrega**: exige verificación con Meta, número dedicado y costo por conversación. Pospuesta (ver `docs/architecture/whatsapp.md`).

## Consecuencias

- Habrá pedidos pendientes de clientes que abrieron WhatsApp y no enviaron el mensaje; para eso existe el estado "cancelado".
- Un pedido nunca tiene un precio que el servidor no haya calculado.
