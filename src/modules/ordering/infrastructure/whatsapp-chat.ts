import type { CustomerChat } from "../application/ports";

const DIGITS = /^\d{10,15}$/;

/**
 * Enlace "click to chat" de WhatsApp (https://wa.me/<número>?text=<mensaje>).
 * Sin número, WhatsApp abre el mensaje y deja que la persona elija el contacto.
 */
export function createWhatsAppChat(businessNumber: string): CustomerChat {
  if (businessNumber !== "" && !DIGITS.test(businessNumber)) {
    throw new RangeError(
      "El número de WhatsApp debe tener solo dígitos, con indicativo de país (57...).",
    );
  }
  return {
    conversationLink: (message) =>
      `https://wa.me/${businessNumber}?text=${encodeURIComponent(message)}`,
  };
}
