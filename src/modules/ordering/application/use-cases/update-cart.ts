import { err, type Result } from "@/shared/kernel";

import {
  addToCart,
  type Cart,
  type CartError,
  changeCartQuantity,
  keepOrderable,
  removeFromCart,
} from "../../domain";
import type { OrderableProducts } from "../ports";

export type AddToCartError = CartError | { readonly code: "cart.product_not_found" };

interface CartDependencies {
  readonly products: OrderableProducts;
}

/*
 * Cada cambio consulta el catálogo una vez por todo el carrito: así el resultado que se guarda queda
 * depurado (sin productos retirados y con cantidades dentro del máximo), aunque la cookie venga editada.
 */
const lookup = ({ products }: CartDependencies, cart: Cart, ...extra: string[]) =>
  products.findForOrder([...cart.map((line) => line.productId), ...extra]);

/** Agrega al carrito con la disponibilidad y el máximo que dice el catálogo, no el navegador. */
export function makeAddToCart(deps: CartDependencies) {
  return async function addProductToCart(
    cart: Cart,
    productId: string,
    quantity: number,
  ): Promise<Result<Cart, AddToCartError>> {
    const found = await lookup(deps, cart, productId);
    const product = found.find((item) => item.productId === productId);
    if (product === undefined) return err({ code: "cart.product_not_found" });
    return addToCart(keepOrderable(cart, found), product, quantity);
  };
}

/** Cambia unidades; si el producto ya no existe o se ocultó, la línea sale del carrito. */
export function makeChangeCartQuantity(deps: CartDependencies) {
  return async function changeQuantity(
    cart: Cart,
    productId: string,
    quantity: number,
  ): Promise<Cart> {
    const found = await lookup(deps, cart);
    const kept = keepOrderable(cart, found);
    const product = found.find((item) => item.productId === productId);
    return product === undefined ? kept : changeCartQuantity(kept, product, quantity);
  };
}

export function makeRemoveFromCart(deps: CartDependencies) {
  return async function removeProduct(cart: Cart, productId: string): Promise<Cart> {
    return removeFromCart(keepOrderable(cart, await lookup(deps, cart)), productId);
  };
}
