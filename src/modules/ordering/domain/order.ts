import { type Cop, err, ok, type Result, sumCop } from "@/shared/kernel";

import { lineSubtotal, type OrderLine } from "./order-line";
import type { OrderNumber } from "./order-number";
import { canTransition, type OrderStatus, type SalesChannel } from "./order-status";

/** Pedido registrado (sección 5). Por ahora todos entran por WhatsApp y sin datos del cliente. */
export interface Order {
  readonly number: OrderNumber;
  readonly channel: SalesChannel;
  readonly status: OrderStatus;
  readonly lines: readonly OrderLine[];
  readonly total: Cop;
  /** Instante ISO 8601 en que se registró. */
  readonly placedAt: string;
}

export interface PlaceOrderInput {
  readonly number: OrderNumber;
  readonly channel: SalesChannel;
  readonly lines: readonly OrderLine[];
  readonly placedAt: Date;
}

export type OrderError =
  | { readonly code: "order.empty" }
  | { readonly code: "order.duplicate_product"; readonly productId: string }
  | {
      readonly code: "order.invalid_transition";
      readonly from: OrderStatus;
      readonly to: OrderStatus;
    };

export function placeOrder(input: PlaceOrderInput): Result<Order, OrderError> {
  if (input.lines.length === 0) return err({ code: "order.empty" });
  const seen = new Set<string>();
  for (const line of input.lines) {
    if (seen.has(line.productId))
      return err({ code: "order.duplicate_product", productId: line.productId });
    seen.add(line.productId);
  }
  return ok({
    number: input.number,
    channel: input.channel,
    status: "pending",
    lines: input.lines,
    total: sumCop(input.lines.map(lineSubtotal)),
    placedAt: input.placedAt.toISOString(),
  });
}

export function changeOrderStatus(order: Order, next: OrderStatus): Result<Order, OrderError> {
  if (order.status === next) return ok(order);
  return canTransition(order.status, next)
    ? ok({ ...order, status: next })
    : err({ code: "order.invalid_transition", from: order.status, to: next });
}
