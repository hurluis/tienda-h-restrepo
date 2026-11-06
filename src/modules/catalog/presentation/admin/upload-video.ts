import { VIDEO_FILE_URL_PREFIXES, VIDEO_STORAGE_ORIGIN } from "@/shared/config/video-hosts";

import { parseVideoUrl } from "../../domain";

/*
 * Sube el video directo al almacenamiento con la URL firmada que preparó el servidor (ADR-0023). Va con
 * XMLHttpRequest y no con fetch porque fetch no informa el avance de una subida. El cuerpo es el mismo
 * formulario multipart que arma supabase-js para un archivo.
 */

/** Por qué no se pudo subir. `aborted` es que la persona pulsó "Cancelar". */
export type VideoPutFailure = "network" | "too_large" | "expired" | "failed";

export type VideoPutResult =
  { readonly ok: true } | { readonly ok: false; readonly reason: VideoPutFailure | "aborted" };

/** El nombre del archivo es único y nunca se reemplaza: el navegador y la red de entrega pueden guardarlo un año. */
const CACHE_SECONDS = "31536000";

const EXPIRED_TOKEN = /jwt|token|expired|signature/i;

/** Lo que dice Storage cuando rechaza el archivo. Una URL vencida llega como 400 con un mensaje sobre el token. */
function failureOf(status: number, responseText: string): VideoPutFailure {
  if (status === 413) return "too_large";
  if (status === 401 || status === 403) return "expired";
  if (status === 400 && EXPIRED_TOKEN.test(responseText)) return "expired";
  return "failed";
}

const SIGNED_UPLOAD_PATH = "/storage/v1/object/upload/sign/";

/** ¿La URL de subida es del almacenamiento de la tienda, y de una subida firmada? Ni otro host ni otra ruta. */
function isTrustedUploadUrl(uploadUrl: string): boolean {
  if (!URL.canParse(uploadUrl)) return false;
  const url = new URL(uploadUrl);
  return url.origin === VIDEO_STORAGE_ORIGIN && url.pathname.startsWith(SIGNED_UPLOAD_PATH);
}

/**
 * Lo que devolvió la acción del servidor, comprobado otra vez en el navegador antes de mandar el archivo o
 * de mostrar nada (defensa en profundidad, ADR-0023): la subida va al almacenamiento de la tienda y el
 * enlace público es un archivo de video que el dominio reconoce tal cual, sin cambios al normalizarlo.
 */
export function isTrustedUploadTicket(ticket: {
  readonly uploadUrl: string;
  readonly publicUrl: string;
}): boolean {
  const publicVideo = parseVideoUrl(ticket.publicUrl, VIDEO_FILE_URL_PREFIXES);
  return (
    isTrustedUploadUrl(ticket.uploadUrl) &&
    publicVideo.ok &&
    publicVideo.value.kind === "file" &&
    publicVideo.value.source === ticket.publicUrl
  );
}

export function putVideo(
  uploadUrl: string,
  video: Blob,
  options: {
    readonly signal: AbortSignal;
    /** Bytes enviados y total de la petición (el total incluye unos cientos de bytes del formulario). */
    readonly onProgress: (loaded: number, total: number) => void;
  },
  createRequest: () => XMLHttpRequest = () => new XMLHttpRequest(),
): Promise<VideoPutResult> {
  return new Promise((resolve) => {
    if (options.signal.aborted) {
      resolve({ ok: false, reason: "aborted" });
      return;
    }
    // Segunda barrera: aunque alguien llame esta función con otra dirección, el archivo no sale de la tienda.
    if (!isTrustedUploadUrl(uploadUrl)) {
      resolve({ ok: false, reason: "failed" });
      return;
    }
    const request = createRequest();
    const body = new FormData();
    body.append("cacheControl", CACHE_SECONDS);
    // Storage toma el archivo del campo sin nombre, como supabase-js.
    body.append("", video);

    request.open("PUT", uploadUrl);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) options.onProgress(event.loaded, event.total);
    };
    request.onload = () =>
      resolve(
        request.status >= 200 && request.status < 300
          ? { ok: true }
          : { ok: false, reason: failureOf(request.status, request.responseText) },
      );
    request.onerror = () => resolve({ ok: false, reason: "network" });
    request.ontimeout = () => resolve({ ok: false, reason: "network" });
    request.onabort = () => resolve({ ok: false, reason: "aborted" });
    options.signal.addEventListener("abort", () => request.abort(), { once: true });
    request.send(body);
  });
}
