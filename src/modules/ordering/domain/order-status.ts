/**
 * Estado de atención del pedido. El dueño lo cambia en el panel después de hablar con el cliente;
 * WhatsApp no informa nada de vuelta (ver docs/architecture/whatsapp.md).
 */
export const ORDER_STATUSES = ["pending", "attended", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Cambios permitidos. Volver a `pending` permite deshacer un cambio por error. */
export const ORDER_STATUS_TRANSITIONS: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  pending: ["attended", "cancelled"],
  attended: ["pending", "cancelled"],
  cancelled: ["pending"],
};

export const canTransition = (from: OrderStatus, to: OrderStatus): boolean =>
  ORDER_STATUS_TRANSITIONS[from].includes(to);

/** Canal por el que entró el pedido (sección 5). `online` llegará con la pasarela de pagos. */
export const SALES_CHANNELS = ["whatsapp", "online"] as const;
export type SalesChannel = (typeof SALES_CHANNELS)[number];
