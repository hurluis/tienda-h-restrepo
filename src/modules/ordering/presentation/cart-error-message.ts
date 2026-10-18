import type { AddToCartError } from "../application";

/** Texto para el cliente cuando no se pudo agregar al carrito. */
export function cartErrorMessage(error: AddToCartError): string {
  switch (error.code) {
    case "cart.unique_piece_already_added":
      return "Este equipo es una pieza única y ya está en tu carrito.";
    case "cart.full":
      return `El carrito admite hasta ${error.max} productos distintos. Envía este pedido y arma otro.`;
    case "cart.product_unavailable":
      return "Este producto se agotó. Escríbenos por WhatsApp y te ayudamos a conseguir uno similar.";
    case "cart.product_not_found":
      return "Este producto ya no está en la tienda. Recarga la página para ver el catálogo actualizado.";
  }
}
