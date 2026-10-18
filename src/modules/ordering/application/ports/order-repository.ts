import type { Order, OrderNumber } from "../../domain";

export interface OrderRepository {
  /** Reserva el siguiente número de pedido. Debe ser único aunque se pida en paralelo (secuencia en BD). */
  nextNumber(): Promise<OrderNumber>;
  save(order: Order): Promise<void>;
  /** Pedido tal como se guardó, con sus líneas y precios copiados (sección 4.2). */
  findByNumber(number: OrderNumber): Promise<Order | null>;
}
