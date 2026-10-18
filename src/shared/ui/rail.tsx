"use client";

import { Children, type ReactNode, useRef } from "react";

import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import styles from "./rail.module.css";

/**
 * Carrusel horizontal (ofertas, relacionados). En celular se desliza con el dedo; en escritorio
 * muestra cinco tarjetas y flechas. Sin JavaScript sigue siendo una fila desplazable.
 */
export function Rail({ label, children }: { label: string; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const scroll = (direction: 1 | -1) => {
    const element = track.current;
    if (element === null) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollBy({
      left: direction * element.clientWidth * 0.8,
      behavior: smooth ? "smooth" : "auto",
    });
  };
  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={`${styles.arrow} ${styles.prev}`}
        onClick={() => scroll(-1)}
        aria-label="Anterior"
      >
        <ChevronLeftIcon />
      </button>
      <ul ref={track} className={styles.rail} aria-label={label}>
        {Children.map(children, (child) => (
          <li>{child}</li>
        ))}
      </ul>
      <button
        type="button"
        className={`${styles.arrow} ${styles.next}`}
        onClick={() => scroll(1)}
        aria-label="Siguiente"
      >
        <ChevronRightIcon />
      </button>
    </div>
  );
}
