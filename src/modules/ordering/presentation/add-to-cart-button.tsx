"use client";

import { useActionState } from "react";

import { buttonClass } from "@/shared/ui/button";
import { CartIcon } from "@/shared/ui/icons";

import { type CartAction, IDLE_CART_STATE } from "./cart-action-state";
import styles from "./purchase.module.css";
import { useCartToast } from "./use-cart-toast";

/**
 * "Agregar al carrito" de las tarjetas (requisito C7). Sin JavaScript sigue funcionando como
 * formulario; con JavaScript avisa "Agregado al carrito · Ver carrito" sin salir de la página.
 * Una pieza única recién agregada queda en "En el carrito", como en el prototipo.
 */
export function AddToCartButton({
  action,
  productId,
  uniquePiece,
}: {
  action: CartAction;
  productId: string;
  uniquePiece: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, IDLE_CART_STATE);
  useCartToast(state);
  const inCart = uniquePiece && state.status === "added";
  return (
    <form action={formAction}>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="quantity" value={1} />
      <button
        type="submit"
        className={buttonClass({ block: true }, styles.cardButton)}
        disabled={pending || inCart}
      >
        {inCart ? (
          "En el carrito"
        ) : (
          <>
            <CartIcon />
            <span>
              Agregar<span className={styles.long}> al carrito</span>
            </span>
          </>
        )}
      </button>
    </form>
  );
}
