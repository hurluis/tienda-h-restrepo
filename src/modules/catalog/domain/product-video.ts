import { err, ok, type Result } from "@/shared/kernel";

/**
 * Videos del producto: de YouTube, de Vimeo o un archivo `.mp4`/`.webm` guardado en el almacenamiento de
 * la tienda. `source` es lo mínimo para reconstruir el video: el id de YouTube (11 caracteres), el id
 * numérico de Vimeo (6 a 12 dígitos) o la URL https completa del archivo.
 */
export const VIDEO_KINDS = ["youtube", "vimeo", "file"] as const;

export type VideoKind = (typeof VIDEO_KINDS)[number];

export interface ProductVideo {
  readonly kind: VideoKind;
  readonly source: string;
  readonly title: string;
}

export const PRODUCT_MAX_VIDEOS = 6;
export const VIDEO_TITLE_MAX_LENGTH = 120;
export const VIDEO_URL_MAX_LENGTH = 2048;

export type VideoUrlError =
  { readonly code: "video.invalid_url" } | { readonly code: "video.host_not_allowed" };

const INVALID_URL: VideoUrlError = { code: "video.invalid_url" };

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID = /^\d{6,12}$/;
const FILE_EXTENSION = /\.(?:mp4|webm)$/i;
// Una barra o un punto codificados pasan intactos por el parser de URL, pero el servidor que sirve el
// archivo puede decodificarlos y salirse de la carpeta permitida.
const ENCODED_PATH_TRICKS = /%(?:2e|2f|5c)/i;

const firstGroup = (pattern: RegExp, text: string): string | null =>
  pattern.exec(text)?.[1] ?? null;

function youtubeId(url: URL): string | null {
  switch (url.host) {
    case "youtube.com":
    case "www.youtube.com":
    case "m.youtube.com":
      return url.pathname === "/watch"
        ? url.searchParams.get("v")
        : firstGroup(/^\/(?:shorts|embed)\/([^/]+)\/?$/, url.pathname);
    case "youtube-nocookie.com":
    case "www.youtube-nocookie.com":
      return firstGroup(/^\/embed\/([^/]+)\/?$/, url.pathname);
    case "youtu.be":
    case "www.youtu.be":
      return firstGroup(/^\/([^/]+)\/?$/, url.pathname);
    default:
      return null;
  }
}

function vimeoId(url: URL): string | null {
  switch (url.host) {
    case "vimeo.com":
    case "www.vimeo.com":
    case "m.vimeo.com":
      return firstGroup(/^\/([^/]+)\/?$/, url.pathname);
    case "player.vimeo.com":
      return firstGroup(/^\/video\/([^/]+)\/?$/, url.pathname);
    default:
      return null;
  }
}

/** Un prefijo sin barra final aceptaría `https://host.mal.com` para `https://host`: se cierra con `/`. */
const closed = (prefix: string): string => (prefix.endsWith("/") ? prefix : `${prefix}/`);

/**
 * Reconoce el enlace que pega el dueño y lo reduce a lo que se guarda. Los archivos solo se aceptan bajo
 * `fileUrlPrefixes` (el almacenamiento de la tienda); se compara sobre `origin + pathname`, ya normalizados
 * por el parser de URL, para que `..`, mayúsculas en el host o `usuario@` no engañen al prefijo.
 */
export function parseVideoUrl(
  value: string,
  fileUrlPrefixes: readonly string[],
): Result<{ kind: VideoKind; source: string }, VideoUrlError> {
  const text = value.trim();
  if (text === "" || text.length > VIDEO_URL_MAX_LENGTH || !URL.canParse(text))
    return err(INVALID_URL);
  const url = new URL(text);
  if (url.protocol !== "https:" || url.username !== "" || url.password !== "")
    return err(INVALID_URL);

  const youtube = youtubeId(url);
  if (youtube !== null) {
    return YOUTUBE_ID.test(youtube) ? ok({ kind: "youtube", source: youtube }) : err(INVALID_URL);
  }
  const vimeo = vimeoId(url);
  if (vimeo !== null) {
    return VIMEO_ID.test(vimeo) ? ok({ kind: "vimeo", source: vimeo }) : err(INVALID_URL);
  }

  if (
    !FILE_EXTENSION.test(url.pathname) ||
    text.includes("?") ||
    text.includes("#") ||
    ENCODED_PATH_TRICKS.test(url.pathname)
  ) {
    return err(INVALID_URL);
  }
  const source = url.origin + url.pathname;
  // Al normalizar, los caracteres con tilde crecen (`í` pasa a `%C3%AD`): el tope también aplica al resultado.
  if (source.length > VIDEO_URL_MAX_LENGTH) return err(INVALID_URL);
  return fileUrlPrefixes.some((prefix) => source.startsWith(closed(prefix)))
    ? ok({ kind: "file", source })
    : err({ code: "video.host_not_allowed" });
}

/** Forma del `source` según el tipo. No sabe de prefijos permitidos: eso lo decide quien lo configura. */
export function isValidVideoSource(kind: VideoKind, source: string): boolean {
  switch (kind) {
    case "youtube":
      return YOUTUBE_ID.test(source);
    case "vimeo":
      return VIMEO_ID.test(source);
    case "file": {
      if (source.length > VIDEO_URL_MAX_LENGTH || !URL.canParse(source)) return false;
      const url = new URL(source);
      return (
        url.protocol === "https:" &&
        url.username === "" &&
        url.password === "" &&
        FILE_EXTENSION.test(url.pathname) &&
        !ENCODED_PATH_TRICKS.test(url.pathname) &&
        source === url.origin + url.pathname
      );
    }
  }
}

/** Enlace para mostrar y volver a pegar en el panel; `parseVideoUrl` lo reconoce de nuevo. */
export function videoPageUrl(video: ProductVideo): string {
  switch (video.kind) {
    case "youtube":
      return `https://www.youtube.com/watch?v=${video.source}`;
    case "vimeo":
      return `https://vimeo.com/${video.source}`;
    case "file":
      return video.source;
  }
}
