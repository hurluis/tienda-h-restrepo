"use client";

import { type ReactNode, useActionState, useEffect, useRef, useState } from "react";

import { buttonClass } from "@/shared/ui/button";
import { CartIcon, MinusIcon, PlusIcon, WhatsAppIcon } from "@/shared/ui/icons";
import { useLegalConsentGate } from "@/shared/ui/use-legal-consent-gate";

import { type CartAction, IDLE_CART_STATE } from "./cart-action-state";
import styles from "./purchase.module.css";
import { useCartToast } from "./use-cart-toast";
import type { OrderFormAction } from "./whatsapp-order-form";

/**
 * Compra en la ficha (prototipo aprobado): cantidad, "Pedir por WhatsApp" (requisito C6) y
 * "Agregar al carrito" (C7). En celular, mientras el botón principal no está a la vista (todavía abajo
 * o ya arriba), aparece una barra fija abajo con el precio (`summary`) y "Pedir", como en el prototipo.
 * Una pieza única (`uniquePiece`) recién agregada deja el botón en "Ya está en tu carrito".
 */
export function PurchasePanel({
  productId,
  maxQuantity,
  uniquePiece,
  orderAction,
  cartAction,
  summary,
}: {
  productId: string;
  maxQuantity: number;
  uniquePiece: boolean;
  orderAction: OrderFormAction;
  cartAction: CartAction;
  summary: ReactNode;
}) {
  const [quantity, setQuantity] = useState(1);
  const [orderState, orderFormAction, ordering] = useActionState(orderAction, { error: null });
  const [cartState, cartFormAction, adding] = useActionState(cartAction, IDLE_CART_STATE);
  useCartToast(cartState);

  const mainButton = useRef<HTMLButtonElement>(null);
  const [barVisible, setBarVisible] = useState(false);
  useEffect(() => {
    document.body.classList.add("has-buybar");
    // Solo en celular (la barra no existe desde 1024 px) y a lo sumo una medida por cuadro: el scroll
    // dispara muchos eventos y cada medida obliga al navegador a calcular el diseño.
    const mobile = window.matchMedia("(max-width: 1023px)");
    let frame = 0;
    const measure = () => {
      frame = 0;
      const box = mainButton.current?.getBoundingClientRect();
      // Visible mientras el botón principal está fuera de la pantalla, arriba o abajo (también al cargar).
      setBarVisible(
        mobile.matches && box !== undefined && (box.bottom < 0 || box.top > window.innerHeight),
      );
    };
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };
    const stop = () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
    const listen = () => {
      if (mobile.matches) {
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
      } else {
        stop();
      }
      schedule();
    };
    listen();
    mobile.addEventListener("change", listen);
    return () => {
      mobile.removeEventListener("change", listen);
      stop();
      cancelAnimationFrame(frame);
      document.body.classList.remove("has-buybar");
    };
  }, []);

  const orderLabel = ordering ? "Abriendo WhatsApp…" : "Pedir por WhatsApp";
  const inCart = uniquePiece && cartState.status === "added";
  const { onSubmit, notice } = useLegalConsentGate();
  return (
    <>
      <form onSubmit={onSubmit} className={styles.panel}>
        <input type="hidden" name="productId" value={productId} />
        <input type="hidden" name="quantity" value={quantity} />
        {maxQuantity > 1 && (
          <div className={styles.quantityRow}>
            <span id="quantity-label">Cantidad</span>
            <div className={styles.stepper} role="group" aria-labelledby="quantity-label">
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                disabled={quantity <= 1}
                aria-label="Una unidad menos"
              >
                <MinusIcon />
              </button>
              <output aria-live="polite">{quantity}</output>
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}
                disabled={quantity >= maxQuantity}
                aria-label="Una unidad más"
              >
                <PlusIcon />
              </button>
            </div>
          </div>
        )}
        <button
          ref={mainButton}
          type="submit"
          data-whatsapp-order
          formAction={orderFormAction}
          className={buttonClass({ size: "lg", block: true })}
          disabled={ordering}
        >
          <WhatsAppIcon />
          {orderLabel}
        </button>
        <button
          type="submit"
          formAction={cartFormAction}
          className={buttonClass({ variant: "outline", size: "lg", block: true })}
          disabled={adding || inCart}
        >
          <CartIcon />
          {inCart ? "Ya está en tu carrito" : "Agregar al carrito"}
        </button>
        {orderState.error !== null && (
          <p className={styles.error} role="alert">
            {orderState.error}
          </p>
        )}
        <div
          className={`${styles.bar} ${barVisible ? styles.barVisible : ""}`}
          aria-hidden={!barVisible}
        >
          <div className={styles.barPrice}>{summary}</div>
          <button
            type="submit"
            data-whatsapp-order
            formAction={orderFormAction}
            className={buttonClass()}
            disabled={ordering}
            tabIndex={barVisible ? 0 : -1}
          >
            <WhatsAppIcon />
            Pedir
          </button>
        </div>
      </form>
      {notice}
    </>
  );
}
