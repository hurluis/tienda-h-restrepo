"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { routes } from "@/shared/config/routes";
import { ArrowUpIcon, WhatsAppIcon } from "@/shared/ui/icons";

import styles from "./floating-actions.module.css";

/**
 * Botón flotante de WhatsApp (sección 2.1) y "volver arriba" encima, como en el prototipo aprobado.
 * En el carrito y en contacto no hay botón flotante: esas páginas ya tienen su propio WhatsApp.
 */
export function FloatingActions({ whatsappHref }: { whatsappHref: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showWhatsApp = pathname !== routes.cart() && pathname !== routes.contact();
  return (
    <>
      {showWhatsApp && (
        <a
          className={styles.whatsapp}
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escríbenos por WhatsApp"
        >
          <WhatsAppIcon />
          <span className={styles.tip} aria-hidden>
            Escríbenos por WhatsApp
          </span>
        </a>
      )}
      <button
        type="button"
        className={`${styles.top} ${scrolled ? styles.show : ""} ${showWhatsApp ? "" : styles.alone}`}
        onClick={() => {
          const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
        }}
        aria-label="Volver arriba"
        tabIndex={scrolled ? 0 : -1}
      >
        <ArrowUpIcon />
      </button>
    </>
  );
}
