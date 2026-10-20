import { err, ok, type Result } from "@/shared/kernel";

import {
  composeOrderMessage,
  MAX_CART_LINES,
  createOrderLine,
  type OrderLine,
  type OrderLineError,
  placeOrder,
} from "../../domain";
import type { OrderItemInput, PlacedOrderDto } from "../dto";
import type { CustomerChat, OrderableProducts } from "../ports";

export interface PlaceWhatsAppOrderDependencies {
  readonly products: OrderableProducts;
  readonly chat: CustomerChat;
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
 * Arma un pedido por WhatsApp (requisitos C5 a C7): valida las líneas, toma del catálogo el precio
 * vigente y compone el mensaje y el enlace. No se guarda (ADR-0019): el pedido llega completo al
 * WhatsApp del dueño y ahí se atiende.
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

    const order = placeOrder(lines);
    // Las líneas ya están validadas y sin repetidos; un error aquí sería un defecto del código.
    if (!order.ok) throw new Error(`Pedido inválido: ${order.error.code}`);

    const message = composeOrderMessage(order.value, deps.storeName);
    return ok({
      total: order.value.total,
      message,
      chatLink: deps.chat.conversationLink(message),
    });
  };
}
