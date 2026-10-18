/** Canal de chat con el negocio. Hoy es WhatsApp; el caso de uso no conoce el formato del enlace. */
export interface CustomerChat {
  /** Enlace que abre la conversación con el mensaje ya escrito. */
  conversationLink(message: string): `https://${string}`;
}
