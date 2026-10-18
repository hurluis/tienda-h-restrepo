"use client";

import { useActionState } from "react";

import { Button } from "@/shared/ui/button";
import { WhatsAppIcon } from "@/shared/ui/icons";

import styles from "./order-form.module.css";

export interface OrderFormState {
  readonly error: string | null;
}

export type OrderFormAction = (
  state: OrderFormState,
  formData: FormData,
) => Promise<OrderFormState>;

/**
 * Botón "Pedir por WhatsApp" de una unidad (producto destacado del inicio, requisito C6). El servidor
 * registra el pedido, calcula el precio y redirige a WhatsApp con el mensaje listo. La ficha, con
 * selector de cantidad, usa `PurchasePanel`.
 */
export function WhatsAppOrderForm({
  action,
  productId,
}: {
  action: OrderFormAction;
  productId: string;
}) {
  const [state, formAction, pending] = useActionState(action, { error: null });
  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="quantity" value={1} />
      <Button type="submit" size="lg" block disabled={pending}>
        <WhatsAppIcon />
        {pending ? "Abriendo WhatsApp…" : "Pedir por WhatsApp"}
      </Button>
      {state.error !== null && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
