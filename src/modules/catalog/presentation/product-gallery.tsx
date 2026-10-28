"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

import { ChevronLeftIcon, ChevronRightIcon, MinusIcon, PlayIcon } from "@/shared/ui/icons";

import type { ImageDto, VideoDto } from "../application";

import styles from "./product-gallery.module.css";
import { VIDEO_ORIGIN_LABELS, videoEmbed } from "./video-embed";

/** Aumento de una foto ampliada dentro del escenario. */
const ZOOM_SCALE = 2.5;
/** Movimiento del dedo, en píxeles, a partir del cual un toque cuenta como arrastre y no como clic. */
const DRAG_THRESHOLD = 6;

/** Foto ampliada y el punto que queda bajo el aumento, en porcentaje del escenario. */
type Zoom = { readonly index: number; readonly x: number; readonly y: number };
/** Arrastre con el dedo sobre una foto ampliada. */
type Drag = { readonly x: number; readonly y: number; readonly from: Zoom; moved: boolean };

const clampPercent = (value: number) => Math.min(100, Math.max(0, value));

/** Punto de `element` bajo el puntero, en porcentaje. */
function pointIn(element: HTMLElement, event: { clientX: number; clientY: number }) {
  const box = element.getBoundingClientRect();
  return {
    x: clampPercent(((event.clientX - box.left) / Math.max(box.width, 1)) * 100),
    y: clampPercent(((event.clientY - box.top) / Math.max(box.height, 1)) * 100),
  };
}

/** Con el reproductor en pantalla completa el escenario no se ve, pero el video no debe detenerse. */
function inFullscreen() {
  const doc = document as Document & { webkitFullscreenElement?: Element | null };
  return (doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null) !== null;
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

/**
 * Reproductor 16:9 centrado en el escenario cuadrado: la ficha no cambia de alto al reproducir. Arranca
 * al montarse, porque la persona acaba de pulsar "Reproducir", y se calla en la limpieza: pausa el archivo
 * y deja el iframe en blanco. La limpieza también corre cuando Next oculta la ficha con `<Activity>` al
 * navegar a otra página, y ahí `display: none` no detiene el sonido.
 */
function VideoPlayer({ video }: { video: VideoDto }) {
  const embed = videoEmbed(video);
  const frame = useRef<HTMLIFrameElement>(null);
  const file = useRef<HTMLVideoElement>(null);

  useLayoutEffect(() => {
    const iframe = frame.current;
    const element = file.current;
    // Después de una limpieza (StrictMode en desarrollo) el iframe quedó en blanco: vuelve a su dirección.
    if (iframe !== null && iframe.getAttribute("src") !== embed.src) iframe.src = embed.src;
    // El reproductor recibe el foco: la fachada que se pulsó ya no existe.
    (iframe ?? element)?.focus({ preventScroll: true });
    // Si el navegador no deja empezar, los controles siguen ahí; el rechazo (también al desmontar) no importa.
    if (element !== null) void element.play().catch(() => undefined);
    return () => {
      element?.pause();
      if (iframe !== null) iframe.src = "about:blank";
    };
  }, [embed.src]);

  return (
    <div className={styles.player}>
      {embed.kind === "frame" ? (
        <iframe
          ref={frame}
          src={embed.src}
          title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          loading="lazy"
        />
      ) : (
        <video
          ref={file}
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
 * carga de inmediato (LCP). Las flechas dan la vuelta: después de la última diapositiva va la primera.
 *
 * Pulsar una foto la amplía dentro del mismo recuadro, en el punto pulsado. En escritorio el aumento
 * sigue al puntero y en celular la foto se arrastra con el dedo. Se aleja con otro clic, con Escape, con
 * el botón "Alejar" o al cambiar de diapositiva.
 *
 * Un video solo se carga y se reproduce cuando la persona lo pulsa. Se detiene (se desmonta) en cuanto
 * cambia de diapositiva, cuando el recuadro sale de la pantalla o cuando la persona se va a otra página;
 * al volver se ve otra vez la fachada y nada suena solo (ADR-0021).
 */
export function ProductGallery({
  images,
  videos,
}: {
  images: readonly ImageDto[];
  videos: readonly VideoDto[];
}) {
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const [current, setCurrent] = useState(0);
  // Diapositiva cuyo reproductor está montado; en todas las demás, el video se ve como fachada.
  const [playing, setPlaying] = useState<number | null>(null);
  // Foto ampliada dentro del escenario, o `null` si ninguna lo está.
  const [zoom, setZoom] = useState<Zoom | null>(null);
  const total = images.length + videos.length;
  const hasVideos = videos.length > 0;
  const hasThumbs = total > 1;

  // Next conserva la ficha oculta con <Activity> al navegar a otra página. Al ocultarse, video y aumento
  // vuelven a su estado inicial: al regresar no suena nada y la foto se ve entera.
  useLayoutEffect(
    () => () => {
      setPlaying(null);
      setZoom(null);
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

  /** Al pasar a otra diapositiva, el video de la anterior se detiene y la foto ampliada se aleja. */
  const leaveUnless = (index: number) => {
    setPlaying((active) => (active === index ? active : null));
    setZoom((zoomed) => (zoomed?.index === index ? zoomed : null));
  };

  const goTo = (index: number) => {
    const element = track.current;
    if (element === null) return;
    // Se detiene al pulsar: el desplazamiento suave tarda en cruzar la mitad de la diapositiva siguiente.
    leaveUnless(index);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: index * element.clientWidth, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <div className={`${styles.gallery} ${hasThumbs ? styles.withThumbs : ""}`}>
      <div
        ref={stage}
        className={styles.stage}
        onKeyDown={(event) => {
          if (event.key === "Escape" && zoom !== null) setZoom(null);
        }}
      >
        <div
          ref={track}
          className={`${styles.track} ${zoom === null ? "" : styles.locked}`}
          tabIndex={0}
          aria-label={hasVideos ? "Fotos y videos del producto" : "Fotos del producto"}
          onScroll={(event) => {
            const element = event.currentTarget;
            const index = Math.round(element.scrollLeft / Math.max(element.clientWidth, 1));
            setCurrent(index);
            // También al deslizar con el dedo o con el teclado.
            leaveUnless(index);
          }}
        >
          {images.map((image, index) => {
            const zoomed = zoom?.index === index ? zoom : null;
            return (
              <div
                key={image.src}
                className={`${styles.slide} ${zoomed === null ? "" : styles.zoomed}`}
                style={
                  zoomed === null
                    ? undefined
                    : ({
                        "--zoom-scale": ZOOM_SCALE,
                        "--zoom-x": `${zoomed.x}%`,
                        "--zoom-y": `${zoomed.y}%`,
                      } as CSSProperties)
                }
              >
                <button
                  type="button"
                  className={styles.zoom}
                  aria-label={`Ampliar foto ${index + 1} de ${images.length}`}
                  aria-pressed={zoomed !== null}
                  onClick={(event) => {
                    // Al soltar un arrastre el navegador también envía un clic: no debe alejar la foto.
                    const dragged = drag.current?.moved === true;
                    drag.current = null;
                    if (dragged) return;
                    if (zoomed !== null) {
                      setZoom(null);
                      return;
                    }
                    // Con el teclado (detail 0) no hay punto pulsado: se amplía el centro.
                    const point =
                      event.detail === 0 ? { x: 50, y: 50 } : pointIn(event.currentTarget, event);
                    setZoom({ index, ...point });
                  }}
                  onPointerDown={(event) => {
                    drag.current =
                      zoomed === null || event.pointerType === "mouse"
                        ? null
                        : { x: event.clientX, y: event.clientY, from: zoomed, moved: false };
                  }}
                  onPointerMove={(event) => {
                    if (zoomed === null) return;
                    // Con el ratón, el aumento sigue al puntero.
                    if (event.pointerType === "mouse") {
                      setZoom({ index, ...pointIn(event.currentTarget, event) });
                      return;
                    }
                    const start = drag.current;
                    if (start === null) return;
                    const dx = event.clientX - start.x;
                    const dy = event.clientY - start.y;
                    if (!start.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
                    start.moved = true;
                    // Con el dedo la foto sigue al arrastre: el punto ampliado se mueve al revés.
                    const box = event.currentTarget.getBoundingClientRect();
                    const factor = 100 / (ZOOM_SCALE - 1);
                    setZoom({
                      index,
                      x: clampPercent(start.from.x - (dx / Math.max(box.width, 1)) * factor),
                      y: clampPercent(start.from.y - (dy / Math.max(box.height, 1)) * factor),
                    });
                  }}
                >
                  <Image
                    src={image.src}
                    alt={`${image.alt}, foto ${index + 1} de ${images.length}`}
                    fill
                    // Ampliada pide una versión más grande para que no se vea borrosa.
                    sizes={
                      zoomed === null
                        ? "(min-width: 1024px) 40vw, 100vw"
                        : "(min-width: 1024px) 100vw, 250vw"
                    }
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : "auto"}
                  />
                </button>
              </div>
            );
          })}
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
        {zoom !== null && (
          <button type="button" className={styles.zoomOut} onClick={() => setZoom(null)}>
            <MinusIcon />
            Alejar
          </button>
        )}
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
    </div>
  );
}
