"use server";

import { redirect } from "next/navigation";

import {
  type CartActionState,
  cartErrorMessage,
  orderErrorMessage,
} from "@/modules/ordering/presentation";

import { getCartView, readCart, writeCart } from "../cart";
import { container } from "../container";
import { LEGAL_CONSENT_REQUIRED, readLegalConsent } from "../legal-consent";
import { orderLineSchema, readOrderLine } from "../order-line-schema";

const RELOAD = "No pudimos leer el producto. Recarga la página e inténtalo de nuevo.";

/**
 * "Agregar al carrito" (requisito C7). La disponibilidad y el máximo los decide el catálogo. No usa el
 * estado anterior que manda el navegador: cada respuesta es un objeto nuevo y eso basta para el aviso.
 */
export async function addToCartAction(
  _state: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const input = readOrderLine(formData);
  if (!input.success) return { status: "error", message: RELOAD };
  const result = await container().ordering.addToCart(
    await readCart(),
    input.data.productId,
    input.data.quantity,
  );
  if (!result.ok) return { status: "error", message: cartErrorMessage(result.error) };
  await writeCart(result.value);
  return { status: "added", message: "Agregado al carrito" };
}

/** Botones − y + del carrito. Datos inválidos se ignoran: la página se vuelve a mostrar igual. */
export async function changeCartQuantityAction(formData: FormData): Promise<void> {
  const input = readOrderLine(formData);
  if (!input.success) return;
  await writeCart(
    await container().ordering.changeCartQuantity(
      await readCart(),
      input.data.productId,
      input.data.quantity,
    ),
  );
}

export async function removeFromCartAction(formData: FormData): Promise<void> {
  const productId = orderLineSchema.shape.productId.safeParse(formData.get("productId"));
  if (!productId.success) return;
  await writeCart(await container().ordering.removeFromCart(await readCart(), productId.data));
}

export interface SendCartState {
  readonly error: string | null;
}

/**
 * "Enviar pedido por WhatsApp": arma el pedido con lo que la vista del carrito deja pedir
 * (los agotados se omiten, como avisa la página) y abre el chat con el mensaje listo.
 */
export async function sendCartOrderAction(_state: SendCartState): Promise<SendCartState> {
  if (!(await readLegalConsent())) {
    return { error: LEGAL_CONSENT_REQUIRED };
  }

  const { orderItems } = await getCartView();
  if (orderItems.length === 0) {
    return { error: "No hay productos disponibles en tu carrito. Agrega alguno del catálogo." };
  }
  const result = await container().ordering.placeWhatsAppOrder(orderItems);
  if (!result.ok) return { error: orderErrorMessage(result.error) };
  redirect(result.value.chatLink);
}
