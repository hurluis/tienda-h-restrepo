/** Datos que salen del módulo de pedidos. Objetos planos y serializables. */

export interface OrderItemInput {
  readonly productId: string;
  readonly quantity: number;
}

export interface PlacedOrderDto {
  readonly orderNumber: string;
  readonly total: number;
  readonly message: string;
  /** Enlace de WhatsApp con el mensaje listo para enviar. */
  readonly chatLink: `https://${string}`;
}
