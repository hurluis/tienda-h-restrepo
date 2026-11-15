"use client";

import { ShareIcon } from "./icons";
import { showToast } from "./toast";

/**
 * Comparte la página sin parámetros (la URL canónica). En el celular abre el menú del sistema
 * (WhatsApp, redes, copiar); donde no existe, copia el enlace. Cancelar el menú no es un error.
 */
export function ShareButton({ title, className }: { title: string; className?: string }) {
  async function share() {
    const url = `${window.location.origin}${window.location.pathname}`;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
      } catch {
        // La persona cerró el menú o el navegador lo negó: no hay nada que avisar.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast("Enlace copiado");
    } catch {
      showToast("No se pudo copiar el enlace");
    }
  }

  return (
    <button type="button" className={className} onClick={share}>
      <ShareIcon width={16} height={16} />
      Compartir
    </button>
  );
}
