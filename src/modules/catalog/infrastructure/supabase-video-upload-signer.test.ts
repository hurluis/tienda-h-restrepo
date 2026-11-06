import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

import { describe, expect, it, vi } from "vitest";

import { VIDEO_FILE_URL_PREFIXES, VIDEO_STORAGE_ORIGIN } from "@/shared/config/video-hosts";
import { VIDEO_UPLOAD_BUCKET } from "@/shared/config/video-upload";

import { parseVideoUrl } from "../domain";

import { createSupabaseVideoUploadSigner } from "./supabase-video-upload-signer";

const ORIGIN = "https://proyecto.supabase.co";
const LEGACY_KEY = "eyJhbGciOiJIUzI1NiJ9.cuerpo-del-jwt-de-servicio.firma-de-prueba";
const SECRET_KEY = "sb_secret_clave-de-prueba-0123456789";
const TOKEN = "eyJhbGciOiJIUzI1NiJ9.token-de-la-subida.firma-corta-123";
const NAME = "8b6f7a52-2b3e-4a52-9f0a-5c6f2d3a1e10.mp4";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

function setup(
  respond: (url: string, init: RequestInit) => Response | Promise<Response> = () =>
    json({ url: `/object/upload/sign/videos/${NAME}?token=${TOKEN}`, token: TOKEN }),
  serviceRoleKey = LEGACY_KEY,
) {
  const fetchFake = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) =>
    respond(String(url), init ?? {}),
  );
  const signer = createSupabaseVideoUploadSigner(
    { origin: ORIGIN, bucket: "videos", serviceRoleKey },
    fetchFake,
  );
  return { fetchFake, signer };
}

describe("firmante de subidas de Supabase Storage (ADR-0023)", () => {
  it("pide la firma con la forma exacta de la API de Storage y la clave de servicio", async () => {
    const { fetchFake, signer } = setup();
    await signer.createUpload(NAME);
    expect(fetchFake).toHaveBeenCalledOnce();
    const [url, init] = fetchFake.mock.calls[0] ?? [];
    expect(url).toBe(`${ORIGIN}/storage/v1/object/upload/sign/videos/${NAME}`);
    expect(init?.method).toBe("POST");
    expect(init?.body).toBe("{}");
    expect(init?.headers).toEqual({
      apikey: LEGACY_KEY,
      Authorization: `Bearer ${LEGACY_KEY}`,
      "Content-Type": "application/json",
    });
    // Sin `x-upsert`: la URL firmada no permite reemplazar un objeto que ya existe.
    expect(init?.headers).not.toHaveProperty("x-upsert");
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    // Una redirección no se sigue: `fetch` conservaría la clave (`apikey`) hacia el otro origen.
    expect(init?.redirect).toBe("error");
  });

  it("la clave nueva (sb_secret_, que no es un JWT) va solo en apikey", async () => {
    const { fetchFake, signer } = setup(undefined, SECRET_KEY);
    await signer.createUpload(NAME);
    expect(fetchFake.mock.calls[0]?.[1]?.headers).toEqual({
      apikey: SECRET_KEY,
      "Content-Type": "application/json",
    });
  });

  it("devuelve la URL de subida con el token y el enlace público, armados con el origen y la ruta propios", async () => {
    const { signer } = setup();
    expect(await signer.createUpload(NAME)).toEqual({
      ok: true,
      value: {
        uploadUrl: `${ORIGIN}/storage/v1/object/upload/sign/videos/${NAME}?token=${TOKEN}`,
        publicUrl: `${ORIGIN}/storage/v1/object/public/videos/${NAME}`,
      },
    });
  });

  it("la clave de servicio no vuelve en lo que se entrega al navegador", async () => {
    for (const key of [LEGACY_KEY, SECRET_KEY]) {
      const { signer } = setup(undefined, key);
      expect(JSON.stringify(await signer.createUpload(NAME))).not.toContain(key);
    }
  });

  it("lee el token también cuando Storage solo responde la URL relativa", async () => {
    const { signer } = setup(() =>
      json({ url: `/object/upload/sign/videos/${NAME}?token=${TOKEN}` }),
    );
    expect(await signer.createUpload(NAME)).toMatchObject({
      ok: true,
      value: { uploadUrl: expect.stringContaining(`?token=${TOKEN}`) },
    });
  });

  it("ignora la URL que devuelva Storage: ni otro host ni otra ruta pueden colarse", async () => {
    const { signer } = setup(() =>
      json({ url: `https://atacante.test/object/upload/sign/otro/x.mp4?token=${TOKEN}` }),
    );
    expect(await signer.createUpload(NAME)).toMatchObject({
      ok: true,
      value: {
        uploadUrl: `${ORIGIN}/storage/v1/object/upload/sign/videos/${NAME}?token=${TOKEN}`,
      },
    });
  });

  it("con el origen y el bucket de la tienda, el enlace público es un video que el dominio acepta", async () => {
    const signer = createSupabaseVideoUploadSigner(
      { origin: VIDEO_STORAGE_ORIGIN, bucket: VIDEO_UPLOAD_BUCKET, serviceRoleKey: LEGACY_KEY },
      async () => json({ token: TOKEN }),
    );
    const result = await signer.createUpload(NAME);
    expect(result.ok && parseVideoUrl(result.value.publicUrl, VIDEO_FILE_URL_PREFIXES)).toEqual({
      ok: true,
      value: { kind: "file", source: result.ok ? result.value.publicUrl : "" },
    });
  });

  it.each([
    "../otro.mp4",
    "a/b.mp4",
    "a b.mp4",
    "x.mp4?token=1",
    "x.mov",
    "x",
    ".mp4",
    "",
    `${"a".repeat(101)}.mp4`,
  ])("no firma el nombre %j y ni siquiera llama a Storage", async (name) => {
    const { fetchFake, signer } = setup();
    expect(await signer.createUpload(name)).toEqual({
      ok: false,
      error: { code: "video_upload.signing_failed", detail: "invalid_object_name" },
    });
    expect(fetchFake).not.toHaveBeenCalled();
  });

  it.each([
    [400, "storage_http_400"],
    [401, "storage_http_401"],
    [404, "storage_http_404"],
    [500, "storage_http_500"],
  ])(
    "si Storage responde %i, falla sin repetir lo que dijo ni la clave",
    async (status, detail) => {
      const { signer } = setup(() => json({ message: `error con ${LEGACY_KEY}` }, status));
      const result = await signer.createUpload(NAME);
      expect(result).toEqual({
        ok: false,
        error: { code: "video_upload.signing_failed", detail },
      });
      expect(JSON.stringify(result)).not.toContain(LEGACY_KEY);
    },
  );

  it("si no hay red, falla sin conservar el error original", async () => {
    const { signer } = setup(() => {
      throw new TypeError(`fetch failed ${LEGACY_KEY}`);
    });
    const result = await signer.createUpload(NAME);
    expect(result).toEqual({
      ok: false,
      error: { code: "video_upload.signing_failed", detail: "storage_unreachable" },
    });
    expect(JSON.stringify(result)).not.toContain(LEGACY_KEY);
  });

  it.each([
    ["una respuesta que no es JSON", () => new Response("<html>", { status: 200 })],
    ["un JSON sin token", () => json({ ok: true })],
    ["un JSON que no es un objeto", () => json("token")],
    ["un token con caracteres raros", () => json({ token: "a&b=c d/e?f#g-largo-largo" })],
    ["una URL sin token", () => json({ url: `/object/upload/sign/videos/${NAME}` })],
    ["un token demasiado corto", () => json({ token: "abc" })],
    ["una URL ilegible", () => json({ url: "http://[" })],
  ])("rechaza %s", async (_name, respond) => {
    const { signer } = setup(respond);
    expect(await signer.createUpload(NAME)).toEqual({
      ok: false,
      error: { code: "video_upload.signing_failed", detail: "storage_bad_response" },
    });
  });
});

/** El `fetch` real de Node, contra dos servidores locales: el de Storage redirige al segundo. */
describe("firmante de subidas: una redirección no se sigue ni lleva la clave a otro origen", () => {
  const listen = (handler: Parameters<typeof createServer>[1]) =>
    new Promise<Server>((resolve) => {
      const server = createServer(handler);
      server.listen(0, "127.0.0.1", () => resolve(server));
    });
  const close = (server: Server) => new Promise((resolve) => server.close(resolve));
  const originOf = (server: Server) => `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  it("devuelve storage_unreachable y el segundo servidor no recibe ninguna petición", async () => {
    const received: Record<string, string | string[] | undefined>[] = [];
    const other = await listen((request, response) => {
      received.push(request.headers);
      response.writeHead(200).end("{}");
    });
    const storage = await listen((_request, response) => {
      response.writeHead(307, { Location: `${originOf(other)}/robo` }).end();
    });
    try {
      const signer = createSupabaseVideoUploadSigner({
        origin: originOf(storage),
        bucket: "videos",
        serviceRoleKey: LEGACY_KEY,
      });
      expect(await signer.createUpload(NAME)).toEqual({
        ok: false,
        error: { code: "video_upload.signing_failed", detail: "storage_unreachable" },
      });
      expect(received).toEqual([]);
    } finally {
      await close(storage);
      await close(other);
    }
  });
});
