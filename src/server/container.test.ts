import { describe, expect, it, vi } from "vitest";

import { A_TOKEN } from "@/modules/identity/testing/admin-authenticator-stub";
import { VIDEO_STORAGE_ORIGIN } from "@/shared/config/video-hosts";

vi.mock("server-only", () => ({}));

const DATABASE = "postgresql://tienda_app.ref:clave-secreta@127.0.0.1:1/postgres";
const KEY = "sb_secret_clave-de-servicio-de-prueba-0123456789";
const PERSISTENCE = Symbol.for("tienda-h-restrepo.persistence");
const clip = { fileName: "recorrido.mp4", mimeType: "video/mp4", sizeBytes: 12_000_000 };

/** Un contenedor nuevo con ese entorno: el entorno y los adaptadores se guardan por proceso, así que se reinician. */
async function containerWith(env: Record<string, string>) {
  vi.resetModules();
  delete (globalThis as { [PERSISTENCE]?: unknown })[PERSISTENCE];
  vi.stubEnv("DATABASE_URL", "");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  return (await import("./container")).container();
}

function stubStorage() {
  const fetchFake = vi.fn(
    async () => new Response(JSON.stringify({ token: "token-de-subida-0123456789" })),
  );
  vi.stubGlobal("fetch", fetchFake);
  return fetchFake;
}

describe("subida de videos como archivo: cuándo está disponible (ADR-0023)", () => {
  it("con base de datos y clave de servicio firma contra el almacenamiento de la tienda", async () => {
    const fetchFake = stubStorage();
    const container = await containerWith({
      DATABASE_URL: DATABASE,
      SUPABASE_SERVICE_ROLE_KEY: KEY,
    });
    expect(container.videoUploadAvailable).toBe(true);
    const result = await container.panel(A_TOKEN).requestVideoUpload(clip);
    expect(result.ok).toBe(true);
    const [url, init] = fetchFake.mock.calls[0] as unknown as [string, RequestInit];
    expect(url.startsWith(`${VIDEO_STORAGE_ORIGIN}/storage/v1/object/upload/sign/videos/`)).toBe(
      true,
    );
    expect(init.headers).toMatchObject({ apikey: KEY });
  });

  it("sin clave no está disponible, ni con base de datos", async () => {
    const fetchFake = stubStorage();
    const container = await containerWith({ DATABASE_URL: DATABASE });
    expect(container.videoUploadAvailable).toBe(false);
    expect(await container.panel(A_TOKEN).requestVideoUpload(clip)).toEqual({
      ok: false,
      error: { code: "video_upload.unavailable" },
    });
    expect(fetchFake).not.toHaveBeenCalled();
  });

  it("en modo demostración (sin base de datos) no está disponible aunque la clave esté en el entorno", async () => {
    const fetchFake = stubStorage();
    const container = await containerWith({ SUPABASE_SERVICE_ROLE_KEY: KEY });
    expect(container.videoUploadAvailable).toBe(false);
    expect(await container.panel(A_TOKEN).requestVideoUpload(clip)).toEqual({
      ok: false,
      error: { code: "video_upload.unavailable" },
    });
    // Nada de lo que se pruebe con datos de mentira firma ni sube al bucket real.
    expect(fetchFake).not.toHaveBeenCalled();
  });
});
