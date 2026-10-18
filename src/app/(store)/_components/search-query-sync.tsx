"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { routes } from "@/shared/config/routes";

/**
 * En el catálogo, el buscador del encabezado muestra la búsqueda actual, como en el prototipo.
 * Solo escribe en el campo (no lo reemplaza): lo que alguien teclee antes de que cargue la página se
 * conserva, y si el campo tiene el foco no se toca. Lee la URL, así que va dentro de `<Suspense>`.
 */
export function SearchQuerySync({ inputId }: { inputId: string }) {
  const pathname = usePathname();
  const query = useSearchParams().get("q") ?? "";
  useEffect(() => {
    const input = document.getElementById(inputId);
    if (!(input instanceof HTMLInputElement) || input === document.activeElement) return;
    if (pathname.startsWith(routes.catalog())) input.value = query;
  }, [inputId, pathname, query]);
  return null;
}
