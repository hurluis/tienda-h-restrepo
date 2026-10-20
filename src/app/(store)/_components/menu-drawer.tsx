"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, type RefObject, Suspense, useEffect, useRef } from "react";

import { CloseIcon, MenuIcon } from "@/shared/ui/icons";

import styles from "./menu-drawer.module.css";

/** Cierra el menú al cambiar de página. Va en Suspense por lo que explica `(store)/layout.tsx`. */
function CloseOnNavigation({ dialog }: { dialog: RefObject<HTMLDialogElement | null> }) {
  const pathname = usePathname();
  useEffect(() => dialog.current?.close(), [dialog, pathname]);
  return null;
}

/**
 * Menú lateral con todas las secciones (prototipo aprobado). En escritorio el botón dice "Menú", como
 * "Todo" en Amazon: reemplaza la franja de categorías que el cliente pidió quitar. El contenido llega
 * ya renderizado del servidor.
 */
export function MenuDrawer({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  const close = () => dialog.current?.close();
  return (
    <>
      <Suspense>
        <CloseOnNavigation dialog={dialog} />
      </Suspense>
      <button
        type="button"
        className={`${styles.open} ${className}`}
        onClick={() => dialog.current?.showModal()}
        aria-label="Abrir menú"
      >
        <MenuIcon />
        <span className={styles.label}>Menú</span>
      </button>
      <dialog
        ref={dialog}
        className={styles.drawer}
        aria-label="Menú"
        onClick={(event) => {
          // Clic en el fondo (fuera del panel) o en un enlace: cerrar.
          if (event.target === dialog.current || (event.target as Element).closest("a")) close();
        }}
      >
        <div className={styles.panel}>
          <div className={styles.head}>
            <strong>Menú</strong>
            <button type="button" className={styles.close} onClick={close} aria-label="Cerrar menú">
              <CloseIcon />
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}
