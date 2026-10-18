import { formatCop, formatLongDate } from "@/shared/kernel";

import type { Order } from "./order";
import { isOnOffer, lineSubtotal, type OrderLine } from "./order-line";

function priceLine(line: OrderLine): string {
  const offer =
    isOnOffer(line) && line.offerEndsOn !== null
      ? ` (oferta hasta el ${formatLongDate(line.offerEndsOn)}, antes ${formatCop(line.regularUnitPrice)})`
      : "";
  return line.quantity === 1
    ? `Precio: ${formatCop(line.unitPrice)}${offer}`
    : `Precio: ${formatCop(line.unitPrice)} c/u${offer} · Subtotal: ${formatCop(lineSubtotal(line))}`;
}

/**
 * Mensaje que el cliente envía por WhatsApp (sección 2.3). Por cada producto lleva nombre,
 * referencia, condición, cantidad, precio aplicado, financiamiento y enlace. Empieza con el
 * número de pedido para que el dueño lo encuentre en el panel.
 */
export function composeOrderMessage(order: Order, storeName: string): string {
  const lines = order.lines.map((line, index) =>
    [
      `${index + 1}. ${line.name}`,
      `   Ref: ${line.reference} · Condición: ${line.conditionLabel}`,
      `   Cantidad: ${line.quantity} · ${priceLine(line)}`,
      `   Acepta financiamiento: ${line.financingAccepted ? "Sí" : "No"}`,
      `   ${line.url}`,
    ].join("\n"),
  );
  return [
    `Hola, vengo de la página web de ${storeName} y quiero hacer el pedido ${order.number}:`,
    ...lines,
    `Total estimado: ${formatCop(order.total)}`,
  ].join("\n\n");
}
