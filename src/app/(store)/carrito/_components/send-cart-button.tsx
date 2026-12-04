"use client";

import { useActionState } from "react";

import { sendCartOrderAction } from "@/server/actions/cart-actions";
import { buttonClass } from "@/shared/ui/button";
import { WhatsAppIcon } from "@/shared/ui/icons";
import { useLegalConsentGate } from "@/shared/ui/use-legal-consent-gate";

import styles from "../cart.module.css";

/** "Enviar pedido por WhatsApp": el servidor arma el pedido con el precio vigente y abre el chat. */
export function SendCartButton({ disabled }: { disabled: boolean }) {
  const [state, formAction, pending] = useActionState(sendCartOrderAction, { error: null });
  const { onSubmit, notice } = useLegalConsentGate();
  return (
    <>
      <form onSubmit={onSubmit} action={formAction} className={styles.send}>
        <button
          type="submit"
          data-whatsapp-order
          className={buttonClass({ size: "lg", block: true })}
          disabled={disabled || pending}
        >
          <WhatsAppIcon />
          {pending ? "Abriendo WhatsApp…" : "Enviar pedido por WhatsApp"}
        </button>
        {state.error !== null && (
          <p className={styles.error} role="alert">
            {state.error}
          </p>
        )}
      </form>
      {notice}
    </>
  );
}
