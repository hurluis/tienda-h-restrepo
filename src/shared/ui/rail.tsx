"use client";

import { Children, type ReactNode, useEffect, useRef, useState } from "react";

import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import styles from "./rail.module.css";

/**
 * Carrusel horizontal (ofertas, relacionados). En celular se desliza con el dedo; en escritorio
 * muestra cinco tarjetas y flechas. Sin JavaScript sigue siendo una fila desplazable.
 * Las flechas solo existen si hay algo más que recorrer y no tienen tope: pasada la última tarjeta
 * vuelven a la primera, y antes de la primera van a la última.
 * ponytail: el dedo y la rueda sí se detienen en los extremos; un deslizamiento infinito exigiría
 * duplicar las tarjetas (enlaces repetidos para lectores de pantalla y buscadores).
 */
export function Rail({ label, children }: { label: string; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const [scrollable, setScrollable] = useState(false);

  // El observador avisa al empezar a mirar y cada vez que cambia el ancho (giro de pantalla, filtros).
  const count = Children.count(children);
  useEffect(() => {
    const element = track.current;
    if (element === null) return;
    const observer = new ResizeObserver(() =>
      setScrollable(element.scrollWidth > element.clientWidth + 1),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [count]);

  const scroll = (direction: 1 | -1) => {
    const element = track.current;
    if (element === null) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
    const last = element.scrollWidth - element.clientWidth;
    if (direction === 1 && element.scrollLeft >= last - 1) {
      element.scrollTo({ left: 0, behavior });
    } else if (direction === -1 && element.scrollLeft <= 1) {
      element.scrollTo({ left: last, behavior });
    } else {
      element.scrollBy({ left: direction * element.clientWidth * 0.8, behavior });
    }
  };
  return (
    <div className={styles.wrap}>
      {scrollable && (
        <button
          type="button"
          className={`${styles.arrow} ${styles.prev}`}
          onClick={() => scroll(-1)}
          aria-label="Anterior"
        >
          <ChevronLeftIcon />
        </button>
      )}
      <ul ref={track} className={styles.rail} aria-label={label}>
        {Children.map(children, (child) => (
          <li>{child}</li>
        ))}
      </ul>
      {scrollable && (
        <button
          type="button"
          className={`${styles.arrow} ${styles.next}`}
          onClick={() => scroll(1)}
          aria-label="Siguiente"
        >
          <ChevronRightIcon />
        </button>
      )}
    </div>
  );
}
