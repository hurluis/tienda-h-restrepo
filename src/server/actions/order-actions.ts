"use server";

import { redirect } from "next/navigation";

import { orderErrorMessage, type OrderFormState } from "@/modules/ordering/presentation";

import { container } from "../container";
import { LEGAL_CONSENT_REQUIRED, readLegalConsent } from "../legal-consent";
import { readOrderLine } from "../order-line-schema";

/**
 * Acción del botón "Pedir por WhatsApp". Todo lo que llega del navegador se valida aquí;
 * el precio no se recibe: lo calcula el catálogo en el servidor.
 */
export async function orderProductAction(
  _state: OrderFormState,
  formData: FormData,
): Promise<OrderFormState> {
  if (!(await readLegalConsent())) {
    return { error: LEGAL_CONSENT_REQUIRED };
  }

  const input = readOrderLine(formData);
  if (!input.success) {
    return { error: "No pudimos leer el pedido. Recarga la página e inténtalo de nuevo." };
  }

  const result = await container().ordering.placeWhatsAppOrder([input.data]);
  if (!result.ok) return { error: orderErrorMessage(result.error) };

  redirect(result.value.chatLink);
}
