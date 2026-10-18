import { type Cart, type CartView, priceCart } from "../../domain";
import type { OrderableProducts } from "../ports";

/**
 * Carrito con precio vigente del catálogo (requisito C7): las líneas que se muestran, lo que entra al
 * pedido (sin agotados) y el total. La página y "Enviar pedido" usan el mismo resultado.
 */
export function makeViewCart({ products }: { readonly products: OrderableProducts }) {
  return async function viewCart(cart: Cart): Promise<CartView> {
    return priceCart(cart, await products.findForOrder(cart.map((line) => line.productId)));
  };
}
