import { describe, expect, it, vi } from "vitest";

import { VIDEO_STORAGE_ORIGIN } from "@/shared/config/video-hosts";

import { isTrustedUploadTicket, putVideo } from "./upload-video";

const NAME = "8b6f7a52-2b3e-4a52-9f0a-5c6f2d3a1e10.mp4";
const URL_TO_PUT = `${VIDEO_STORAGE_ORIGIN}/storage/v1/object/upload/sign/videos/${NAME}?token=t`;
const PUBLIC_URL = `${VIDEO_STORAGE_ORIGIN}/storage/v1/object/public/videos/${NAME}`;

/** XMLHttpRequest mínimo: guarda lo que se le pide y deja que la prueba dispare los eventos. */
class FakeRequest {
  upload: { onprogress: ((event: ProgressEvent) => void) | null } = { onprogress: null };
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  ontimeout: (() => void) | null = null;
  onabort: (() => void) | null = null;
  status = 0;
  responseText = "";
  opened: [string, string] | null = null;
  sent: FormData | null = null;
  open = (method: string, url: string) => {
    this.opened = [method, url];
  };
  send = (body: FormData) => {
    this.sent = body;
  };
  abort = vi.fn(() => this.onabort?.());
  finish(status: number, responseText = "") {
    this.status = status;
    this.responseText = responseText;
    this.onload?.();
  }
  progress(loaded: number, total: number, lengthComputable = true) {
    this.upload.onprogress?.({ loaded, total, lengthComputable } as ProgressEvent);
  }
}

function start(video = new Blob(["video"], { type: "video/mp4" })) {
  const request = new FakeRequest();
  const controller = new AbortController();
  const onProgress = vi.fn();
  const result = putVideo(
    URL_TO_PUT,
    video,
    { signal: controller.signal, onProgress },
    () => request as unknown as XMLHttpRequest,
  );
  return { request, controller, onProgress, result };
}

describe("subida del video con XMLHttpRequest (ADR-0023)", () => {
  it("hace un PUT a la URL firmada con el archivo en el campo sin nombre y la caché de un año", () => {
    const { request } = start();
    expect(request.opened).toEqual(["PUT", URL_TO_PUT]);
    const fields = [...(request.sent?.entries() ?? [])];
    expect(fields.map(([name]) => name)).toEqual(["cacheControl", ""]);
    expect(fields[0]?.[1]).toBe("31536000");
    expect(fields[1]?.[1]).toBeInstanceOf(Blob);
  });

  it("informa el avance solo cuando el navegador conoce el total", async () => {
    const { request, onProgress, result } = start();
    request.progress(10, 100);
    request.progress(50, 100, false);
    request.progress(100, 100);
    request.finish(200);
    await result;
    expect(onProgress.mock.calls).toEqual([
      [10, 100],
      [100, 100],
    ]);
  });

  it.each([200, 201, 204])("un %i es éxito", async (status) => {
    const { request, result } = start();
    request.finish(status);
    expect(await result).toEqual({ ok: true });
  });

  it.each([
    [413, "", "too_large"],
    [401, "", "expired"],
    [403, "", "expired"],
    [400, '{"message":"Jwt expired"}', "expired"],
    [400, '{"error":"InvalidSignature"}', "expired"],
    [400, '{"message":"mime type not supported"}', "failed"],
    [409, '{"error":"Duplicate"}', "failed"],
    [500, "", "failed"],
  ])("un %i con %j es %s", async (status, text, reason) => {
    const { request, result } = start();
    request.finish(status, text);
    expect(await result).toEqual({ ok: false, reason });
  });

  it("un corte de red o un tiempo agotado son 'network'", async () => {
    const first = start();
    first.request.onerror?.();
    expect(await first.result).toEqual({ ok: false, reason: "network" });
    const second = start();
    second.request.ontimeout?.();
    expect(await second.result).toEqual({ ok: false, reason: "network" });
  });

  it("al cancelar aborta la petición y lo informa como cancelación", async () => {
    const { request, controller, result } = start();
    controller.abort();
    expect(request.abort).toHaveBeenCalledOnce();
    expect(await result).toEqual({ ok: false, reason: "aborted" });
  });

  it("si ya estaba cancelada, ni siquiera abre la petición", async () => {
    const request = new FakeRequest();
    const controller = new AbortController();
    controller.abort();
    const result = await putVideo(
      URL_TO_PUT,
      new Blob(["x"]),
      { signal: controller.signal, onProgress: vi.fn() },
      () => request as unknown as XMLHttpRequest,
    );
    expect(result).toEqual({ ok: false, reason: "aborted" });
    expect(request.opened).toBeNull();
  });

  it("usa XMLHttpRequest del navegador si no se le da otro", async () => {
    const instances: FakeRequest[] = [];
    vi.stubGlobal(
      "XMLHttpRequest",
      class extends FakeRequest {
        constructor() {
          super();
          instances.push(this);
        }
      },
    );
    const pending = putVideo(URL_TO_PUT, new Blob(["x"]), {
      signal: new AbortController().signal,
      onProgress: vi.fn(),
    });
    instances[0]?.finish(200);
    expect(await pending).toEqual({ ok: true });
  });
});

describe("la URL de subida solo puede ser del almacenamiento de la tienda", () => {
  it.each([
    ["otro sitio", `https://atacante.test/storage/v1/object/upload/sign/videos/${NAME}?token=t`],
    ["http en vez de https", URL_TO_PUT.replace("https:", "http:")],
    [
      "un host que solo empieza igual",
      URL_TO_PUT.replace(".supabase.co", ".supabase.co.atacante.test"),
    ],
    [
      "el origen oculto tras un usuario",
      `https://${VIDEO_STORAGE_ORIGIN.slice(8)}@atacante.test/x`,
    ],
    [
      "otra ruta del mismo sitio",
      `${VIDEO_STORAGE_ORIGIN}/storage/v1/object/public/videos/${NAME}`,
    ],
    ["algo que no es una URL", "videos/a.mp4"],
  ])("putVideo no abre la petición con %s", async (_name, uploadUrl) => {
    const request = new FakeRequest();
    const result = await putVideo(
      uploadUrl,
      new Blob(["x"]),
      { signal: new AbortController().signal, onProgress: vi.fn() },
      () => request as unknown as XMLHttpRequest,
    );
    expect(result).toEqual({ ok: false, reason: "failed" });
    expect(request.opened).toBeNull();
    expect(request.sent).toBeNull();
  });

  it("acepta lo que firma el servidor: subida firmada y enlace público del mismo almacenamiento", () => {
    expect(isTrustedUploadTicket({ uploadUrl: URL_TO_PUT, publicUrl: PUBLIC_URL })).toBe(true);
  });

  it.each([
    [
      "una subida a otro sitio",
      {
        uploadUrl: "https://atacante.test/storage/v1/object/upload/sign/v/a.mp4?token=t",
        publicUrl: PUBLIC_URL,
      },
    ],
    [
      "una subida a una ruta que no es de subida firmada",
      { uploadUrl: `${VIDEO_STORAGE_ORIGIN}/rest/v1/x`, publicUrl: PUBLIC_URL },
    ],
    [
      "un enlace público de otro sitio",
      {
        uploadUrl: URL_TO_PUT,
        publicUrl: `https://atacante.test/storage/v1/object/public/videos/${NAME}`,
      },
    ],
    [
      "un enlace de YouTube",
      { uploadUrl: URL_TO_PUT, publicUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    ],
    [
      "un enlace que no es un archivo de video",
      {
        uploadUrl: URL_TO_PUT,
        publicUrl: `${VIDEO_STORAGE_ORIGIN}/storage/v1/object/public/videos/${NAME.replace(".mp4", ".html")}`,
      },
    ],
    ["un enlace público con consulta", { uploadUrl: URL_TO_PUT, publicUrl: `${PUBLIC_URL}?x=1` }],
    [
      "un enlace público que se sale de la carpeta",
      {
        uploadUrl: URL_TO_PUT,
        publicUrl: `${VIDEO_STORAGE_ORIGIN}/storage/v1/object/public/videos/../../${NAME}`,
      },
    ],
    ["un enlace público vacío", { uploadUrl: URL_TO_PUT, publicUrl: "" }],
  ])("rechaza %s", (_name, ticket) => {
    expect(isTrustedUploadTicket(ticket)).toBe(false);
  });
});
