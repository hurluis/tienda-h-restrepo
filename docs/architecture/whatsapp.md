# Pedidos por WhatsApp

Cómo funciona hoy el pedido por WhatsApp, qué estados tiene y cómo evolucionará. Decisión: [ADR-0012](../adr/0012-precio-en-servidor-y-pedido-registrado.md).

## Flujo

```mermaid
sequenceDiagram
  actor Cliente
  participant Ficha as Ficha de producto
  participant Accion as Server Action
  participant Pedidos as placeWhatsAppOrder
  participant Catalogo as Catálogo
  participant WhatsApp

  Cliente->>Ficha: Pulsa "Pedir por WhatsApp"
  Ficha->>Accion: productId y cantidad (sin precio)
  Accion->>Pedidos: entrada validada
  Pedidos->>Catalogo: precio vigente y disponibilidad de hoy
  Catalogo-->>Pedidos: producto con precio calculado en el servidor
  Pedidos->>Pedidos: registra el pedido P-000143 como pendiente
  Pedidos-->>Accion: mensaje y enlace wa.me
  Accion-->>Cliente: redirige a WhatsApp con el mensaje escrito
  Cliente->>WhatsApp: envía (o no) el mensaje
```

## Mensaje

Empieza con el número de pedido y, por cada producto, incluye nombre, referencia, condición, cantidad, precio aplicado (con la fecha de fin de la oferta y el precio anterior si aplica), si acepta financiamiento y el enlace a la ficha (sección 2.3). La prueba `order-message.test.ts` fija el formato exacto.

## Estados del pedido

| Estado    | Significa                                       | Pasa a                          |
| --------- | ----------------------------------------------- | ------------------------------- |
| Pendiente | El cliente pulsó el botón                       | Atendido, Cancelado             |
| Atendido  | El dueño habló con el cliente                   | Pendiente (deshacer), Cancelado |
| Cancelado | No se concretó o el cliente no envió el mensaje | Pendiente (deshacer)            |

El estado lo cambia el dueño en el panel. WhatsApp no avisa nada de vuelta a la tienda.

## Límites conocidos

- Si el cliente cierra WhatsApp sin enviar, el pedido queda pendiente: el dueño lo cancela.
- Los pedidos se guardan en PostgreSQL (`tienda.orders` y `tienda.order_lines`, [ADR-0018](../adr/0018-postgresql-en-supabase.md)): el número sale de una secuencia y el pedido entra con sus líneas en una sola sentencia. Sin `DATABASE_URL` (desarrollo y pruebas) quedan en memoria.
- Sin `WHATSAPP_BUSINESS_NUMBER`, WhatsApp abre el mensaje y deja elegir el contacto (útil en desarrollo).

## Evolución posible

La API oficial de WhatsApp Business (Meta) permitiría marcar el pedido como "mensaje recibido" de forma automática. Exige verificar el negocio, un número dedicado y pago por conversación; para el tamaño actual no se justifica. Si se adopta, entra como un adaptador nuevo detrás de un puerto, sin cambiar el caso de uso.
