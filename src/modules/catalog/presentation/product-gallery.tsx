"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { ChevronLeftIcon, ChevronRightIcon, PlayIcon } from "@/shared/ui/icons";

import type { ImageDto, VideoDto } from "../application";

import { productImageAlt } from "./product-image-alt";
import styles from "./product-gallery.module.css";
import { ProductPhotoViewer } from "./product-photo-viewer";
import { VideoFacade, VideoPlayer } from "./product-video";

/**
 * Ancho del escenario medido en la página: en celular, la pantalla menos márgenes y relleno (88 %); en
 * escritorio, hasta 430 px con una sola foto. Un ancho fiel evita bajar la foto de 1200 px cuando basta
 * la de 1080 px (LCP de la ficha, ADR-0022).
 */
const STAGE_SIZES = "(min-width: 1440px) 430px, (min-width: 1024px) 31vw, 88vw";

/** Con el reproductor en pantalla completa el escenario no se ve, pero el video no debe detenerse. */
function inFullscreen() {
  const doc = document as Document & { webkitFullscreenElement?: Element | null };
  return (doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null) !== null;
}

/**
 * Galería de la ficha (prototipo aprobado): primero las fotos y después los videos, que se deslizan con
 * el dedo, tienen flechas en escritorio y miniaturas que marcan la diapositiva visible. La primera foto
 * carga de inmediato (LCP). Las flechas dan la vuelta: después de la última diapositiva va la primera.
 *
 * Pulsar una foto abre `ProductPhotoViewer`, un panel grande sobre la ficha (sin ocupar toda la
 * pantalla) con pestañas de fotos y videos, donde un segundo clic sobre la foto activa la lupa. Al
 * cerrarlo, la ficha muestra la foto que quedó a la vista.
 *
 * Un video solo se carga y se reproduce cuando la persona lo pulsa. Se detiene (se desmonta) en cuanto
 * cambia de diapositiva, cuando el recuadro sale de la pantalla o cuando la persona se va a otra página;
 * al volver se ve otra vez la fachada y nada suena solo (ADR-0021).
 */
export function ProductGallery({
  title,
  images,
  videos,
}: {
  /** Nombre del producto, que encabeza el panel de fotos ampliadas. */
  title: string;
  images: readonly ImageDto[];
  videos: readonly VideoDto[];
}) {
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  // Diapositiva cuyo reproductor está montado; en todas las demás, el video se ve como fachada.
  const [playing, setPlaying] = useState<number | null>(null);
  // Foto abierta en el panel ampliado, o `null` con el panel cerrado.
  const [viewing, setViewing] = useState<number | null>(null);
  const total = images.length + videos.length;
  const hasVideos = videos.length > 0;
  const hasThumbs = total > 1;

  // Next conserva la ficha oculta con <Activity> al navegar a otra página. Al ocultarse, el video y el
  // panel de fotos vuelven a su estado inicial: al regresar no suena nada ni hay nada abierto.
  useLayoutEffect(
    () => () => {
      setPlaying(null);
      setViewing(null);
    },
    [],
  );

  // Si el recuadro sale de la pantalla mientras suena un video, se detiene.
  useEffect(() => {
    const element = stage.current;
    if (playing === null || element === null || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry !== undefined && !entry.isIntersecting && !inFullscreen()) setPlaying(null);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [playing]);

  /** Al pasar a otra diapositiva, el video de la anterior se detiene. */
  const stopUnless = (index: number) => setPlaying((active) => (active === index ? active : null));

  const goTo = (index: number) => {
    const element = track.current;
    if (element === null) return;
    // Se detiene al pulsar: el desplazamiento suave tarda en cruzar la mitad de la diapositiva siguiente.
    stopUnless(index);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: index * element.clientWidth, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <div className={`${styles.gallery} ${hasThumbs ? styles.withThumbs : ""}`}>
      <div ref={stage} className={styles.stage}>
        <div
          ref={track}
          className={styles.track}
          tabIndex={0}
          aria-label={hasVideos ? "Fotos y videos del producto" : "Fotos del producto"}
          onScroll={(event) => {
            const element = event.currentTarget;
            const index = Math.round(element.scrollLeft / Math.max(element.clientWidth, 1));
            setCurrent(index);
            // También al deslizar con el dedo o con el teclado.
            stopUnless(index);
          }}
        >
          {images.map((image, index) => (
            <div key={image.src} className={styles.slide}>
              <button
                type="button"
                className={styles.zoom}
                onClick={() => {
                  // Nunca suenan dos videos: el de la ficha se detiene al abrir el panel.
                  setPlaying(null);
                  setViewing(index);
                }}
                aria-label={`Ampliar foto ${index + 1} de ${images.length}`}
                aria-haspopup="dialog"
              >
                <Image
                  src={image.src}
                  alt={productImageAlt(title, image.alt, index, images.length)}
                  fill
                  sizes={STAGE_SIZES}
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                />
              </button>
            </div>
          ))}
          {videos.map((video, videoIndex) => {
            const index = images.length + videoIndex;
            return (
              <div
                key={`${videoIndex}-${video.source}`}
                className={`${styles.slide} ${styles.videoSlide}`}
                role="group"
                aria-label={`Video ${videoIndex + 1} de ${videos.length}`}
              >
                {playing === index ? (
                  <VideoPlayer video={video} />
                ) : (
                  <VideoFacade video={video} onPlay={() => setPlaying(index)} />
                )}
              </div>
            );
          })}
        </div>
        {total > 1 && (
          <>
            <button
              type="button"
              className={`${styles.arrow} ${styles.prev}`}
              onClick={() => goTo((current - 1 + total) % total)}
              aria-label={hasVideos ? "Anterior" : "Foto anterior"}
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              className={`${styles.arrow} ${styles.next}`}
              onClick={() => goTo((current + 1) % total)}
              aria-label={hasVideos ? "Siguiente" : "Foto siguiente"}
            >
              <ChevronRightIcon />
            </button>
          </>
        )}
      </div>
      {hasThumbs && (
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
              <Image
                src={image.src}
                alt={productImageAlt(title, image.alt, index, images.length, "thumbnail")}
                width={64}
                height={64}
                sizes="64px"
              />
            </button>
          ))}
          {videos.map((video, videoIndex) => {
            const index = images.length + videoIndex;
            return (
              <button
                key={`${videoIndex}-${video.source}`}
                type="button"
                className={`${styles.thumb} ${styles.videoThumb}`}
                onClick={() => goTo(index)}
                aria-label={`Ver video ${videoIndex + 1}: ${video.title}`}
                aria-current={index === current}
              >
                <PlayIcon />
              </button>
            );
          })}
        </div>
      )}
      {viewing !== null && (
        <ProductPhotoViewer
          title={title}
          images={images}
          videos={videos}
          start={viewing}
          onClose={(last) => {
            setViewing(null);
            if (last === current) return;
            goTo(last);
            // El diálogo devuelve el foco a la foto que se pulsó; mejor la que quedó a la vista.
            const button = track.current?.children[last]?.querySelector("button");
            button?.focus({ preventScroll: true });
          }}
        />
      )}
    </div>
  );
}
