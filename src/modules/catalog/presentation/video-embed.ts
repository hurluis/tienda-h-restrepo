import type { VideoDto } from "../application";
import type { VideoKind } from "../domain";

/** De dónde sale el video, en palabras de quien compra. */
export const VIDEO_ORIGIN_LABELS: Readonly<Record<VideoKind, string>> = {
  youtube: "YouTube",
  vimeo: "Vimeo",
  file: "Video",
};

/**
 * Cómo se reproduce un video: dentro de un `iframe` del proveedor o con la etiqueta `<video>` si es un
 * archivo propio. Las direcciones piden reproducción inmediata porque solo se arman después del clic de
 * la persona (nunca antes: ver `ProductGallery`).
 */
export type VideoEmbed =
  | { readonly kind: "frame"; readonly src: string }
  | { readonly kind: "file"; readonly src: string };

/**
 * YouTube va por `youtube-nocookie.com` (sin cookies de seguimiento hasta que se reproduce) y Vimeo con
 * `dnt=1` (no rastrear). Hosts y rutas son fijos: del dato solo entra el id, codificado, y el archivo se
 * usa tal cual porque el dominio ya limitó su origen (`VIDEO_FILE_URL_PREFIXES`) y la CSP lo vuelve a exigir.
 */
export function videoEmbed(video: Pick<VideoDto, "kind" | "source">): VideoEmbed {
  const id = encodeURIComponent(video.source);
  switch (video.kind) {
    case "youtube":
      return {
        kind: "frame",
        src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`,
      };
    case "vimeo":
      return { kind: "frame", src: `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1` };
    case "file":
      return { kind: "file", src: video.source };
  }
}
