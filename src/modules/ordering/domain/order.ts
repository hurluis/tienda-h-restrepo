import { type Cop, err, ok, type Result, sumCop } from "@/shared/kernel";

import { lineSubtotal, type OrderLine } from "./order-line";

/**
 * Pedido que el cliente envía por WhatsApp. No se guarda (ADR-0019): existe mientras se arma el
 * mensaje, y el dueño lo recibe completo en su chat.
 */
export interface Order {
  readonly lines: readonly OrderLine[];
  readonly total: Cop;
}

export type OrderError =
  | { readonly code: "order.empty" }
  | { readonly code: "order.duplicate_product"; readonly productId: string };

export function placeOrder(lines: readonly OrderLine[]): Result<Order, OrderError> {
  if (lines.length === 0) return err({ code: "order.empty" });
  const seen = new Set<string>();
  for (const line of lines) {
    if (seen.has(line.productId))
      return err({ code: "order.duplicate_product", productId: line.productId });
    seen.add(line.productId);
  }
  return ok({ lines, total: sumCop(lines.map(lineSubtotal)) });
}
