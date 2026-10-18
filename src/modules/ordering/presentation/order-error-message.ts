import type { PlaceOrderError } from "../application";

/** Texto para el cliente: qué pasó y qué puede hacer. */
export function orderErrorMessage(error: PlaceOrderError): string {
  switch (error.code) {
    case "order.empty":
      return "Tu pedido está vacío. Agrega al menos un producto.";
    case "order.too_many_items":
      return `Un pedido puede tener hasta ${error.max} productos distintos. Divide el pedido en dos.`;
    case "order.invalid_item":
      return "La cantidad de uno de los productos no es válida. Revisa el pedido e inténtalo de nuevo.";
    case "order.products_not_found":
      return "Uno de los productos ya no está disponible en la tienda. Recarga la página para ver el catálogo actualizado.";
    case "order_line.product_unavailable":
      return "Este producto se agotó. Escríbenos por WhatsApp y te ayudamos a conseguir uno igual o similar.";
    case "order_line.invalid_quantity":
      return error.max === 1
        ? "Este equipo es una pieza única: solo se puede pedir 1 unidad."
        : `La cantidad debe estar entre 1 y ${error.max}.`;
  }
}
