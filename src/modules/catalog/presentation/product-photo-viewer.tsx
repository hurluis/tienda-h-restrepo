"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  PlayIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@/shared/ui/icons";

import type { ImageDto, VideoDto } from "../application";

import { productImageAlt } from "./product-image-alt";
import styles from "./product-photo-viewer.module.css";
import { VideoFacade, VideoPlayer } from "./product-video";
import { VIDEO_ORIGIN_LABELS } from "./video-embed";

/** Límites y pasos de la lupa: pulsar la foto la acerca de una vez; los botones, de a poco. */
const ZOOM_MAX = 3.5;
const ZOOM_STEP = 0.75;
const ZOOM_ON_CLICK = 2.5;
/** Movimiento del dedo, en píxeles, a partir del cual un toque cuenta como arrastre y no como clic. */
const DRAG_THRESHOLD = 6;
/** Desplazamiento horizontal mínimo, en píxeles, para que un gesto sin lupa pase de foto. */
const SWIPE_DISTANCE = 50;

/** Aumento de la lupa y punto de la foto que queda bajo ella, en porcentaje. */
type Zoom = { readonly scale: number; readonly x: number; readonly y: number };
/** Pestaña visible del panel. */
type Tab = "images" | "videos";
/** Gesto con el dedo sobre la foto: arrastrar con lupa o deslizar sin ella. */
type Gesture = { readonly x: number; readonly y: number; readonly from: Zoom; moved: boolean };

const NO_ZOOM: Zoom = { scale: 1, x: 50, y: 50 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Punto de `element` bajo el puntero, en porcentaje. */
function pointIn(element: HTMLElement, event: { clientX: number; clientY: number }) {
  const box = element.getBoundingClientRect();
  return {
    x: clamp(((event.clientX - box.left) / Math.max(box.width, 1)) * 100, 0, 100),
    y: clamp(((event.clientY - box.top) / Math.max(box.height, 1)) * 100, 0, 100),
  };
}

/**
 * Fotos y videos del producto en un panel grande sobre la ficha, sin ocupar toda la pantalla (como en
 * Amazon), con una pestaña para cada cosa si el producto tiene videos. Es un `<dialog>` modal: el foco se
 * queda dentro, Escape o el fondo lo cierran y el foco vuelve a la foto que se pulsó.
 *
 * Imágenes: pulsar la foto activa la lupa en el punto pulsado; en escritorio sigue al puntero y en celular
 * se arrastra con el dedo. Los botones acercan y alejan de a poco. Sin lupa, las flechas, el teclado, las
 * miniaturas o deslizar el dedo recorren las fotos en círculo.
 *
 * Videos: cada uno es una fachada hasta que se pulsa. Se detiene (se desmonta) al pasar a otro video, al
 * cambiar de pestaña, al cerrar el panel y cuando Next oculta la ficha al navegar (ADR-0021).
 */
export function ProductPhotoViewer({
  title,
  images,
  videos,
  start,
  onClose,
}: {
  title: string;
  images: readonly ImageDto[];
  videos: readonly VideoDto[];
  start: number;
  /** Recibe la foto que quedó a la vista, para mostrarla también en la ficha. */
  onClose: (index: number) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const [index, setIndex] = useState(start);
  const [zoom, setZoom] = useState<Zoom>(NO_ZOOM);
  const [tab, setTab] = useState<Tab>("images");
  const [videoIndex, setVideoIndex] = useState(0);
  // Solo el video elegido puede tener el reproductor montado, y solo después de pulsarlo.
  const [videoPlaying, setVideoPlaying] = useState(false);
  const total = images.length;
  const image = images[index];
  const video = videos[videoIndex];
  const zoomed = zoom.scale > 1;

  useLayoutEffect(() => {
    const element = dialog.current;
    // Con StrictMode el efecto corre dos veces: abrir un diálogo ya abierto lanza un error.
    if (element !== null && !element.open) element.showModal();
    // Si Next oculta la ficha (<Activity>) con el panel abierto, se cierra: un modal abierto dejaría
    // inerte la página a la que se llega.
    return () => element?.close();
  }, []);

  const show = (next: number) => {
    setIndex((next + total) % total);
    setZoom(NO_ZOOM);
  };
  const showVideo = (next: number) => {
    setVideoIndex((next + videos.length) % videos.length);
    setVideoPlaying(false);
  };
  const openTab = (next: Tab) => {
    setTab(next);
    setZoom(NO_ZOOM);
    setVideoPlaying(false);
  };
  const scaleBy = (step: number) =>
    setZoom((current) => {
      const scale = clamp(current.scale + step, 1, ZOOM_MAX);
      return scale === 1 ? NO_ZOOM : { ...current, scale };
    });

  if (image === undefined) return null;
  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-labelledby="photo-viewer-title"
      onClose={(event) => {
        // Con StrictMode el diálogo se cierra y se vuelve a abrir antes de que llegue este evento.
        if (!event.currentTarget.open) onClose(index);
      }}
      onCancel={(event) => {
        // Con la lupa puesta, el primer Escape solo aleja la foto.
        if (!zoomed) return;
        event.preventDefault();
        setZoom(NO_ZOOM);
      }}
      onClick={(event) => {
        // El panel ocupa todo el diálogo: un clic que llega al propio diálogo cayó en el fondo.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        const step = event.key === "ArrowLeft" ? -1 : 1;
        if (tab === "videos") {
          if (videos.length > 1) showVideo(videoIndex + step);
          return;
        }
        if (!zoomed && total > 1) show(index + step);
      }}
    >
      <div className={styles.panel}>
        <div className={styles.head}>
          <div className={styles.headRow}>
            <h2 id="photo-viewer-title" className={styles.title}>
              {title}
            </h2>
            <button
              type="button"
              className={styles.close}
              onClick={() => dialog.current?.close()}
              aria-label="Cerrar fotos"
            >
              <CloseIcon />
            </button>
          </div>
          {videos.length > 0 && (
            <div className={styles.tabs} role="tablist" aria-label="Fotos y videos">
              {(
                [
                  ["images", `Imágenes (${total})`],
                  ["videos", `Videos (${videos.length})`],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  id={`photo-viewer-tab-${value}`}
                  className={styles.tab}
                  aria-selected={tab === value}
                  onClick={() => openTab(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {tab === "videos" && video !== undefined ? (
          <div
            className={`${styles.stage} ${styles.videoStage}`}
            role="tabpanel"
            aria-labelledby="photo-viewer-tab-videos"
          >
            {videoPlaying ? (
              <VideoPlayer key={videoIndex} video={video} />
            ) : (
              <VideoFacade video={video} onPlay={() => setVideoPlaying(true)} />
            )}
            {videos.length > 1 && (
              <>
                <button
                  type="button"
                  className={`${styles.arrow} ${styles.prev}`}
                  onClick={() => showVideo(videoIndex - 1)}
                  aria-label="Video anterior"
                >
                  <ChevronLeftIcon />
                </button>
                <button
                  type="button"
                  className={`${styles.arrow} ${styles.next}`}
                  onClick={() => showVideo(videoIndex + 1)}
                  aria-label="Video siguiente"
                >
                  <ChevronRightIcon />
                </button>
              </>
            )}
          </div>
        ) : (
          <div className={styles.stage}>
            <button
              type="button"
              className={`${styles.photo} ${zoomed ? styles.zoomed : ""}`}
              style={
                zoomed
                  ? ({
                      "--zoom-scale": zoom.scale,
                      "--zoom-x": `${zoom.x}%`,
                      "--zoom-y": `${zoom.y}%`,
                    } as CSSProperties)
                  : undefined
              }
              aria-label={`Lupa sobre la foto ${index + 1} de ${total}`}
              aria-pressed={zoomed}
              onClick={(event) => {
                // Al soltar un arrastre o un deslizamiento el navegador también envía un clic.
                const moved = gesture.current?.moved === true;
                gesture.current = null;
                if (moved) return;
                if (zoomed) {
                  setZoom(NO_ZOOM);
                  return;
                }
                // Con el teclado (detail 0) no hay punto pulsado: se acerca el centro.
                const point =
                  event.detail === 0 ? { x: 50, y: 50 } : pointIn(event.currentTarget, event);
                setZoom({ scale: ZOOM_ON_CLICK, ...point });
              }}
              onPointerDown={(event) => {
                gesture.current =
                  event.pointerType === "mouse"
                    ? null
                    : { x: event.clientX, y: event.clientY, from: zoom, moved: false };
              }}
              onPointerMove={(event) => {
                // Con el ratón, la lupa sigue al puntero.
                if (event.pointerType === "mouse") {
                  if (zoomed) setZoom({ ...zoom, ...pointIn(event.currentTarget, event) });
                  return;
                }
                const start = gesture.current;
                if (start === null) return;
                const dx = event.clientX - start.x;
                const dy = event.clientY - start.y;
                if (!start.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
                start.moved = true;
                if (!zoomed) return;
                // Con el dedo la foto sigue al arrastre: el punto bajo la lupa se mueve al revés.
                const box = event.currentTarget.getBoundingClientRect();
                const factor = 100 / (zoom.scale - 1);
                setZoom({
                  ...zoom,
                  x: clamp(start.from.x - (dx / Math.max(box.width, 1)) * factor, 0, 100),
                  y: clamp(start.from.y - (dy / Math.max(box.height, 1)) * factor, 0, 100),
                });
              }}
              onPointerUp={(event) => {
                const start = gesture.current;
                if (start === null || zoomed || total < 2) return;
                const dx = event.clientX - start.x;
                if (
                  Math.abs(dx) >= SWIPE_DISTANCE &&
                  Math.abs(dx) > Math.abs(event.clientY - start.y)
                )
                  show(index + (dx < 0 ? 1 : -1));
              }}
            >
              <Image
                src={image.src}
                alt={productImageAlt(title, image.alt, index, total, "expanded")}
                fill
                // Con la lupa pide una versión más grande para que no se vea borrosa.
                sizes={
                  zoomed ? "(min-width: 1024px) 230vw, 350vw" : "(min-width: 1024px) 65vw, 100vw"
                }
                loading="eager"
                draggable={false}
              />
            </button>
            {total > 1 && (
              <>
                <button
                  type="button"
                  className={`${styles.arrow} ${styles.prev}`}
                  onClick={() => show(index - 1)}
                  aria-label="Foto anterior"
                >
                  <ChevronLeftIcon />
                </button>
                <button
                  type="button"
                  className={`${styles.arrow} ${styles.next}`}
                  onClick={() => show(index + 1)}
                  aria-label="Foto siguiente"
                >
                  <ChevronRightIcon />
                </button>
              </>
            )}
          </div>
        )}

        {tab === "videos" ? (
          <div className={styles.side}>
            <span className={styles.count} aria-live="polite">
              Video {videoIndex + 1} de {videos.length}
            </span>
            <ul className={styles.videoList}>
              {videos.map((item, itemIndex) => (
                <li key={`${itemIndex}-${item.source}`}>
                  <button
                    type="button"
                    className={styles.videoItem}
                    onClick={() => showVideo(itemIndex)}
                    aria-current={itemIndex === videoIndex}
                  >
                    <PlayIcon />
                    <span>
                      <strong>{item.title}</strong>
                      <small>{VIDEO_ORIGIN_LABELS[item.kind]}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className={styles.side}>
            <div className={styles.tools} role="group" aria-label="Lupa">
              <button
                type="button"
                className={styles.tool}
                onClick={() => scaleBy(ZOOM_STEP)}
                disabled={zoom.scale >= ZOOM_MAX}
                aria-label="Acercar"
              >
                <ZoomInIcon />
              </button>
              <button
                type="button"
                className={styles.tool}
                onClick={() => scaleBy(-ZOOM_STEP)}
                disabled={!zoomed}
                aria-label="Alejar"
              >
                <ZoomOutIcon />
              </button>
              <span className={styles.count} aria-live="polite">
                Foto {index + 1} de {total}
              </span>
            </div>
            {total > 1 && (
              <div className={styles.thumbs}>
                {images.map((thumb, thumbIndex) => (
                  <button
                    key={thumb.src}
                    type="button"
                    className={styles.thumb}
                    onClick={() => show(thumbIndex)}
                    aria-label={`Ver foto ${thumbIndex + 1}`}
                    aria-current={thumbIndex === index}
                  >
                    <Image
                      src={thumb.src}
                      alt={productImageAlt(title, thumb.alt, thumbIndex, total, "thumbnail")}
                      width={72}
                      height={72}
                      sizes="72px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
