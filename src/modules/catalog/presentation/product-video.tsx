"use client";

import { useLayoutEffect, useRef } from "react";

import { PlayIcon } from "@/shared/ui/icons";

import type { VideoDto } from "../application";

import styles from "./product-video.module.css";
import { VIDEO_ORIGIN_LABELS, videoEmbed } from "./video-embed";

/** Fachada del video: no carga nada de terceros (ni miniatura ni reproductor) hasta que se pulsa. */
export function VideoFacade({ video, onPlay }: { video: VideoDto; onPlay: () => void }) {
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
 * Reproductor 16:9 centrado en su recuadro: nada cambia de alto al reproducir. Arranca al montarse,
 * porque la persona acaba de pulsar "Reproducir", y se calla en la limpieza: pausa el archivo y deja el
 * iframe en blanco. Quien lo usa lo desmonta para detenerlo; la limpieza también corre cuando Next oculta
 * la ficha con `<Activity>` al navegar a otra página, y ahí `display: none` no detiene el sonido.
 */
export function VideoPlayer({ video }: { video: VideoDto }) {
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
