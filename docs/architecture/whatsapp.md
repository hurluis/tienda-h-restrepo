# Pedidos por WhatsApp

Cómo funciona hoy el pedido por WhatsApp y cómo evolucionará. Decisiones: [ADR-0012](../adr/0012-precio-en-servidor-y-pedido-registrado.md) (precio en el servidor) y [ADR-0019](../adr/0019-pedidos-solo-por-whatsapp.md) (los pedidos no se guardan).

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
  Pedidos->>Pedidos: valida las líneas, calcula el total y arma el mensaje
  Pedidos-->>Accion: mensaje y enlace wa.me
  Accion-->>Cliente: redirige a WhatsApp con el mensaje escrito
  Cliente->>WhatsApp: envía (o no) el mensaje
```

## Mensaje

Empieza con "Hola, vengo de la página web de Jorge H. Restrepo y quiero hacer este pedido:" y, por cada producto, incluye nombre, referencia, condición, cantidad, precio aplicado (con la fecha de fin de la oferta y el precio anterior si aplica), si acepta financiamiento y el enlace a la ficha (sección 2.3). Termina con el total estimado. La prueba `order-message.test.ts` fija el formato exacto.

## Sin registro de pedidos

El pedido no se guarda en la base de datos ni en memoria: el mensaje es su único registro y el dueño lo atiende desde su WhatsApp. Por eso no hay número de pedido ni estados (pendiente, atendido, cancelado), y el historial de pedidos del panel (A8) quedó fuera de alcance.

## Límites conocidos

- Si el cliente cierra WhatsApp sin enviar, el pedido no llega y la tienda no se entera: WhatsApp no avisa nada de vuelta.
- Sin `WHATSAPP_BUSINESS_NUMBER`, WhatsApp abre el mensaje y deja elegir el contacto (útil en desarrollo).

## Evolución posible

- La API oficial de WhatsApp Business (Meta) permitiría saber si el mensaje llegó. Exige verificar el negocio, un número dedicado y pago por conversación; para el tamaño actual no se justifica. Si se adopta, entra como un adaptador nuevo detrás de un puerto, sin cambiar el caso de uso.
- Los pagos en línea (fase 4) volverán a necesitar pedidos guardados, con canal, estado de pago y cliente invitado. Se diseñarán con su propio ADR.
