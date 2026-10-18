import { type Clock, err, ok, type Result } from "@/shared/kernel";

import {
  composeOrderMessage,
  MAX_CART_LINES,
  createOrderLine,
  type OrderLine,
  type OrderLineError,
  placeOrder,
} from "../../domain";
import type { OrderItemInput, PlacedOrderDto } from "../dto";
import type { CustomerChat, OrderableProducts, OrderRepository } from "../ports";

export interface PlaceWhatsAppOrderDependencies {
  readonly orders: OrderRepository;
  readonly products: OrderableProducts;
  readonly chat: CustomerChat;
  readonly clock: Clock;
  readonly storeName: string;
}

export type PlaceOrderError =
  | { readonly code: "order.empty" }
  | { readonly code: "order.too_many_items"; readonly max: number }
  | { readonly code: "order.invalid_item"; readonly productId: string }
  | { readonly code: "order.products_not_found"; readonly productIds: readonly string[] }
  | OrderLineError;

/** Límite de productos distintos por pedido (el mismo del carrito), para frenar abusos del formulario. */
export const MAX_ITEMS_PER_ORDER = MAX_CART_LINES;

function mergeItems(items: readonly OrderItemInput[]): OrderItemInput[] {
  const quantities = new Map<string, number>();
  for (const item of items)
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  return [...quantities].map(([productId, quantity]) => ({ productId, quantity }));
}

/**
 * Registra un pedido por WhatsApp (requisitos C5 a C7 y A8) y arma el mensaje.
 *
 * El pedido queda "pendiente" en cuanto el cliente pulsa el botón, aunque luego no envíe el mensaje:
 * WhatsApp no confirma nada de vuelta. El dueño lo marca como atendido o cancelado en el panel.
 */
export function makePlaceWhatsAppOrder(deps: PlaceWhatsAppOrderDependencies) {
  return async function placeWhatsAppOrder(
    items: readonly OrderItemInput[],
  ): Promise<Result<PlacedOrderDto, PlaceOrderError>> {
    if (items.length === 0) return err({ code: "order.empty" });
    if (items.length > MAX_ITEMS_PER_ORDER) {
      return err({ code: "order.too_many_items", max: MAX_ITEMS_PER_ORDER });
    }
    // Cada línea se valida antes de unirlas: así -5 y +6 del mismo producto no se compensan.
    const invalid = items.find((item) => !Number.isSafeInteger(item.quantity) || item.quantity < 1);
    if (invalid !== undefined)
      return err({ code: "order.invalid_item", productId: invalid.productId });
    const merged = mergeItems(items);

    const found = new Map(
      (await deps.products.findForOrder(merged.map((item) => item.productId))).map((product) => [
        product.productId,
        product,
      ]),
    );
    const resolved = merged.flatMap((item) => {
      const product = found.get(item.productId);
      return product === undefined ? [] : [{ product, quantity: item.quantity }];
    });
    if (resolved.length < merged.length) {
      const missing = merged
        .filter((item) => !found.has(item.productId))
        .map((item) => item.productId);
      return err({ code: "order.products_not_found", productIds: missing });
    }

    const lines: OrderLine[] = [];
    for (const { product, quantity } of resolved) {
      const line = createOrderLine(product, quantity);
      if (!line.ok) return line;
      lines.push(line.value);
    }

    const order = placeOrder({
      number: await deps.orders.nextNumber(),
      channel: "whatsapp",
      lines,
      placedAt: deps.clock.now(),
    });
    // Las líneas ya están validadas y sin repetidos; un error aquí sería un defecto del código.
    if (!order.ok) throw new Error(`Pedido inválido: ${order.error.code}`);
    await deps.orders.save(order.value);

    const message = composeOrderMessage(order.value, deps.storeName);
    return ok({
      orderNumber: order.value.number,
      total: order.value.total,
      message,
      chatLink: deps.chat.conversationLink(message),
    });
  };
}
