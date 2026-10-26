import { type CalendarDate, type Cop, err, multiplyCop, ok, type Result } from "@/shared/kernel";

/**
 * Producto tal como lo necesita un pedido. Lo entrega el puerto `OrderableProducts`;
 * el módulo de pedidos no conoce el modelo interno del catálogo.
 */
export interface OrderableProduct {
  readonly productId: string;
  readonly reference: string;
  readonly name: string;
  /** Condición ya traducida para el cliente: "Nuevo", "Reacondicionada", "Importada de segunda". */
  readonly conditionLabel: string;
  readonly isAvailable: boolean;
  readonly maxQuantity: number;
  readonly unitPrice: Cop;
  readonly regularUnitPrice: Cop;
  readonly offerEndsOn: CalendarDate | null;
  readonly financingAccepted: boolean;
  readonly url: string;
}

/**
 * Línea del pedido. Copia los datos del producto en el momento de pedir, con el precio realmente
 * aplicado (sección 4.2): es el que lleva el mensaje.
 */
export interface OrderLine {
  readonly productId: string;
  readonly reference: string;
  readonly name: string;
  readonly conditionLabel: string;
  readonly quantity: number;
  readonly unitPrice: Cop;
  readonly regularUnitPrice: Cop;
  readonly offerEndsOn: CalendarDate | null;
  readonly financingAccepted: boolean;
  readonly url: string;
}

export type OrderLineError =
  | { readonly code: "order_line.product_unavailable"; readonly productId: string }
  | {
      readonly code: "order_line.invalid_quantity";
      readonly productId: string;
      readonly max: number;
    };

export function createOrderLine(
  product: OrderableProduct,
  quantity: number,
): Result<OrderLine, OrderLineError> {
  if (!product.isAvailable)
    return err({ code: "order_line.product_unavailable", productId: product.productId });
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > product.maxQuantity) {
    return err({
      code: "order_line.invalid_quantity",
      productId: product.productId,
      max: product.maxQuantity,
    });
  }
  return ok({
    productId: product.productId,
    reference: product.reference,
    name: product.name,
    conditionLabel: product.conditionLabel,
    quantity,
    unitPrice: product.unitPrice,
    regularUnitPrice: product.regularUnitPrice,
    offerEndsOn: product.offerEndsOn,
    financingAccepted: product.financingAccepted,
    url: product.url,
  });
}

export const lineSubtotal = (line: OrderLine): Cop => multiplyCop(line.unitPrice, line.quantity);

export const isOnOffer = (line: OrderLine): boolean =>
  line.offerEndsOn !== null && line.unitPrice < line.regularUnitPrice;
