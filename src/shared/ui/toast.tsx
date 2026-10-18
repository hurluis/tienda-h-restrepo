"use client";

import type { Route } from "next";
import Link from "next/link";
import { useEffect, useState } from "react";

import styles from "./toast.module.css";

interface ToastMessage {
  readonly text: string;
  readonly action?: { readonly label: string; readonly href: Route };
  readonly id: number;
}

const EVENT = "tienda:toast";
let nextId = 0;

/** Muestra un aviso breve abajo de la pantalla ("Agregado al carrito · Ver carrito"). */
export function showToast(text: string, action?: ToastMessage["action"]): void {
  window.dispatchEvent(
    new CustomEvent<ToastMessage>(EVENT, { detail: { text, action, id: ++nextId } }),
  );
}

/** Contenedor único del aviso; va una vez en el layout de la tienda. */
export function Toaster() {
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const onToast = (event: Event) => setToast((event as CustomEvent<ToastMessage>).detail);
    window.addEventListener(EVENT, onToast);
    return () => window.removeEventListener(EVENT, onToast);
  }, []);

  useEffect(() => {
    if (toast === null) return;
    const timer = window.setTimeout(() => setToast(null), 3_200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <div className={`${styles.toast} ${toast === null ? "" : styles.show}`} role="status">
      {toast !== null && (
        <>
          <span>{toast.text}</span>
          {toast.action !== undefined && (
            <Link href={toast.action.href} onClick={() => setToast(null)}>
              {toast.action.label}
            </Link>
          )}
        </>
      )}
    </div>
  );
}
