"use client";

import { useLinkStatus } from "next/link";

import styles from "./link-pending.module.css";

/**
 * Confirma el clic mientras llega la página destino; va dentro de un `<Link>` y cubre al contenedor
 * posicionado más cercano. Si la página ya estaba precargada, `pending` nunca llega a ser verdadero.
 */
export function LinkPending() {
  const { pending } = useLinkStatus();
  return <span aria-hidden className={styles.hint} data-pending={pending ? "" : undefined} />;
}
