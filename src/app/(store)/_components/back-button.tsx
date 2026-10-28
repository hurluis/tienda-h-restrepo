"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { ChevronLeftIcon } from "@/shared/ui/icons";

import styles from "./page.module.css";

/**
 * ¿Hay una página anterior de la tienda? La Navigation API solo ve páginas del mismo origen, justo lo
 * que se necesita saber.
 * ponytail: sin ella (navegadores anteriores a 2026) `history.length` también cuenta la página de
 * origen y "Volver" saldría de la tienda, igual que el botón del navegador. Quitar el respaldo cuando
 * esos navegadores dejen de ser relevantes.
 */
function hasPreviousStorePage(): boolean {
  if (window.navigation !== undefined) return window.navigation.canGoBack;
  return window.history.length > 1;
}

/**
 * Botón "‹ Volver" de las páginas internas, con texto para que no haga falta el botón del navegador.
 * Si la persona llegó navegando por la tienda retrocede como ese botón; si abrió el enlace directo o
 * venía de otro sitio (por ejemplo Google), o sin JavaScript, es un enlace normal a `fallbackHref` y no
 * la saca de la tienda.
 */
export function BackButton({ fallbackHref }: { fallbackHref: Route }) {
  const router = useRouter();
  return (
    <Link
      href={fallbackHref}
      className={styles.back}
      onClick={(event) => {
        // Con Ctrl/Cmd/Shift el navegador abre el destino aparte; sin página anterior, el enlace ya sabe adónde ir.
        if (event.metaKey || event.ctrlKey || event.shiftKey || !hasPreviousStorePage()) return;
        event.preventDefault();
        router.back();
      }}
    >
      <ChevronLeftIcon />
      Volver
    </Link>
  );
}
