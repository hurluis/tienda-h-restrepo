"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/shared/ui/icons";

import type { ImageDto } from "../application";

import styles from "./product-photo-viewer.module.css";

/** Desplazamiento horizontal mínimo, en píxeles, para que un gesto cuente como deslizar. */
const SWIPE_DISTANCE = 50;

/**
 * Fotos del producto a pantalla completa. Es un `<dialog>` modal: el foco se queda dentro, Escape lo
 * cierra y al cerrar el foco vuelve a la foto que se pulsó. Se recorre en círculo, con flechas, teclado
 * o deslizando el dedo; no lleva leyenda sobre la foto.
 */
export function ProductPhotoViewer({
  images,
  start,
  onClose,
}: {
  images: readonly ImageDto[];
  start: number;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipeFrom = useRef<number | null>(null);
  const [index, setIndex] = useState(start);
  const total = images.length;
  const image = images[index];

  useEffect(() => {
    // Con StrictMode el efecto corre dos veces: abrir un diálogo ya abierto lanza un error.
    if (dialog.current?.open === false) dialog.current.showModal();
  }, []);

  const step = (direction: 1 | -1) => setIndex((current) => (current + direction + total) % total);

  if (image === undefined) return null;
  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-label="Fotos ampliadas del producto"
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}
    >
      <div className={styles.bar}>
        <span aria-live="polite">
          Foto {index + 1} de {total}
        </span>
        <button
          type="button"
          className={styles.close}
          onClick={() => dialog.current?.close()}
          aria-label="Cerrar fotos ampliadas"
        >
          <CloseIcon />
        </button>
      </div>
      <div
        className={styles.stage}
        onPointerDown={(event) => {
          swipeFrom.current = event.clientX;
        }}
        onPointerUp={(event) => {
          const from = swipeFrom.current;
          swipeFrom.current = null;
          if (from === null || total < 2) return;
          const distance = event.clientX - from;
          if (Math.abs(distance) >= SWIPE_DISTANCE) step(distance < 0 ? 1 : -1);
        }}
      >
        <Image
          src={image.src}
          alt={`${image.alt}, foto ${index + 1} de ${total}`}
          fill
          sizes="100vw"
          loading="eager"
          draggable={false}
        />
        {total > 1 && (
          <>
            <button
              type="button"
              className={`${styles.arrow} ${styles.prev}`}
              onClick={() => step(-1)}
              aria-label="Foto anterior"
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              className={`${styles.arrow} ${styles.next}`}
              onClick={() => step(1)}
              aria-label="Foto siguiente"
            >
              <ChevronRightIcon />
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}
