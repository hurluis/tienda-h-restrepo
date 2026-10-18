/**
 * API pública del módulo de pedidos.
 * Otros módulos y la capa web solo importan desde aquí, nunca desde carpetas internas.
 */
export * from "./application";
export {
  type Cart,
  type CartLine,
  type CartView,
  type CartViewLine,
  cartUnits,
  composeAvailabilityQuestion,
  composeContactMessage,
  composeSearchQuestion,
  MAX_CART_LINES,
} from "./domain";
export type { OrderStatus, SalesChannel } from "./domain";
