"use client";

import { useEffect } from "react";

import { routes } from "@/shared/config/routes";
import { showToast } from "@/shared/ui/toast";

import type { CartActionState } from "./cart-action-state";

/** Avisa el resultado de "Agregar al carrito", con acceso directo al carrito si se agregó. */
export function useCartToast(state: CartActionState): void {
  useEffect(() => {
    if (state.status === "idle") return;
    showToast(
      state.message,
      state.status === "added" ? { label: "Ver carrito", href: routes.cart() } : undefined,
    );
  }, [state]);
}
