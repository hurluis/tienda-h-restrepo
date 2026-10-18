import type { OrderRepository } from "../application/ports";
import { type Order, orderNumberFromSequence } from "../domain";

/**
 * ponytail: pedidos en memoria del proceso, con tope. Se pierden al reiniciar, no se comparten entre
 * instancias serverless y el consecutivo vuelve a empezar: es un adaptador de desarrollo hasta conectar
 * la base de datos (ADR-0008). El tope evita que una avalancha de pedidos falsos agote la memoria (ADR-0013).
 */
export const IN_MEMORY_ORDERS_LIMIT = 1_000;

export function createInMemoryOrderRepository({
  firstSequence = 1,
  limit = IN_MEMORY_ORDERS_LIMIT,
} = {}): OrderRepository {
  let sequence = firstSequence - 1;
  const orders = new Map<string, Order>();
  return {
    nextNumber: async () => orderNumberFromSequence(++sequence),
    save: async (order) => {
      orders.delete(order.number);
      orders.set(order.number, order);
      // Un Map recorre en orden de inserción: los primeros son los más viejos.
      for (const number of orders.keys()) {
        if (orders.size <= limit) break;
        orders.delete(number);
      }
    },
    findByNumber: async (number) => orders.get(number) ?? null,
  };
}
