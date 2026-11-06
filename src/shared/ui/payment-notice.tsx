import type { ReactNode } from "react";

import { CardIcon } from "./icons";
import styles from "./payment-notice.module.css";

/**
 * Aviso informativo con icono de tarjeta (corrección 1 del cliente, ADR-0016): sin botones ni
 * enlaces, porque la tienda no cobra en línea. El texto lo pone quien lo usa (`STORE.paymentNotice`);
 * va en la caja de compra de la ficha y en el resumen del carrito.
 */
export function PaymentNotice({ children }: { children: ReactNode }) {
  return (
    <p className={styles.notice}>
      <CardIcon />
      <span>{children}</span>
    </p>
  );
}
