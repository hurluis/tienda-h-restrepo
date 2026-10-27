"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { ChevronLeftIcon, ChevronRightIcon, PlayIcon } from "@/shared/ui/icons";

import type { ImageDto, VideoDto } from "../application";

import styles from "./product-gallery.module.css";
import { ProductPhotoViewer } from "./product-photo-viewer";
import { VIDEO_ORIGIN_LABELS, videoEmbed } from "./video-embed";

/** El reproductor recibe el foco al montarse: la fachada que se pulsó ya no existe. */
const focusOnMount = (element: HTMLElement | null) => element?.focus({ preventScroll: true });

/** Archivo propio: empieza a sonar porque la persona acaba de pulsar "Reproducir". */
function startFile(video: HTMLVideoElement | null) {
  if (video === null) return;
  video.focus({ preventScroll: true });
  // Si el navegador no deja empezar, los controles siguen ahí; el rechazo (también al desmontar) no importa.
  void video.play().catch(() => undefined);
}

/** Fachada del video: no carga nada de terceros (ni miniatura ni reproductor) hasta que se pulsa. */
function VideoFacade({ video, onPlay }: { video: VideoDto; onPlay: () => void }) {
  return (
    <div className={styles.facade}>
      <button
        type="button"
        className={styles.play}
        onClick={onPlay}
        aria-label={`Reproducir video: ${video.title}`}
      >
        <PlayIcon />
      </button>
      <span className={styles.origin}>{VIDEO_ORIGIN_LABELS[video.kind]}</span>
      <strong className={styles.videoTitle}>{video.title}</strong>
    </div>
  );
}

/** Reproductor 16:9 centrado en el escenario cuadrado: la ficha no cambia de alto al reproducir. */
function VideoPlayer({ video }: { video: VideoDto }) {
  const embed = videoEmbed(video);
  return (
    <div className={styles.player}>
      {embed.kind === "frame" ? (
        <iframe
          ref={focusOnMount}
          src={embed.src}
          title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          loading="lazy"
        />
      ) : (
        <video
          ref={startFile}
          src={embed.src}
          aria-label={video.title}
          controls
          playsInline
          preload="metadata"
        />
      )}
    </div>
  );
}

/**
 * Galería de la ficha (prototipo aprobado): primero las fotos y después los videos, que se deslizan con
 * el dedo, tienen flechas en escritorio y miniaturas que marcan la diapositiva visible. La primera foto
 * carga de inmediato (LCP). Pulsar una foto la abre ampliada. Las flechas dan la vuelta: después de la
 * última diapositiva va la primera. Un video solo se carga y se reproduce cuando la persona lo pulsa, y
 * se detiene (se desmonta) en cuanto cambia de diapositiva (ADR-0021).
 */
export function ProductGallery({
  images,
  videos,
}: {
  images: readonly ImageDto[];
  videos: readonly VideoDto[];
}) {
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  // Diapositiva cuyo reproductor está montado; en todas las demás, el video se ve como fachada.
  const [playing, setPlaying] = useState<number | null>(null);
  // Foto abierta en grande, o `null` con el visor cerrado.
  const [viewing, setViewing] = useState<number | null>(null);
  const total = images.length + videos.length;
  const hasVideos = videos.length > 0;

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
    <div className={styles.gallery}>
      <div className={styles.stage}>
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
                onClick={() => setViewing(index)}
                aria-label={`Ampliar foto ${index + 1} de ${images.length}`}
                aria-haspopup="dialog"
              >
                <Image
                  src={image.src}
                  alt={`${image.alt}, foto ${index + 1} de ${images.length}`}
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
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
      {total > 1 && (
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
        <ProductPhotoViewer images={images} start={viewing} onClose={() => setViewing(null)} />
      )}
    </div>
  );
}
