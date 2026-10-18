"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { ChevronLeftIcon, ChevronRightIcon } from "@/shared/ui/icons";

import type { ImageDto } from "../application";

import styles from "./product-gallery.module.css";

/**
 * Galería de la ficha (prototipo aprobado): se desliza con el dedo, tiene flechas en escritorio y
 * miniaturas que marcan la foto visible. La primera foto carga de inmediato (LCP).
 */
export function ProductGallery({ images }: { images: readonly ImageDto[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  const goTo = (index: number) => {
    const element = track.current;
    if (element === null) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: index * element.clientWidth, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <div className={styles.gallery}>
      <div className={styles.stage}>
        <div
          ref={track}
          className={styles.track}
          tabIndex={0}
          aria-label="Fotos del producto"
          onScroll={(event) => {
            const element = event.currentTarget;
            setCurrent(Math.round(element.scrollLeft / Math.max(element.clientWidth, 1)));
          }}
        >
          {images.map((image, index) => (
            <div key={image.src} className={styles.slide}>
              <Image
                src={image.src}
                alt={`${image.alt}, foto ${index + 1} de ${images.length}`}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
              />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <button
              type="button"
              className={`${styles.arrow} ${styles.prev}`}
              onClick={() => goTo(Math.max(current - 1, 0))}
              aria-label="Foto anterior"
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              className={`${styles.arrow} ${styles.next}`}
              onClick={() => goTo(Math.min(current + 1, images.length - 1))}
              aria-label="Foto siguiente"
            >
              <ChevronRightIcon />
            </button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className={styles.thumbs}>
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              className={styles.thumb}
              onClick={() => goTo(index)}
              aria-label={`Ver foto ${index + 1}`}
              aria-current={index === current}
            >
              <Image src={image.src} alt="" width={64} height={64} sizes="64px" />
            </button>
          ))}
        </div>
      )}
      <p className={styles.note}>Imagen ilustrativa.</p>
    </div>
  );
}
