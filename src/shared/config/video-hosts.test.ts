import { describe, expect, it } from "vitest";

import nextConfig from "../../../next.config";

import { VIDEO_FILE_URL_PREFIXES, VIDEO_STORAGE_ORIGIN } from "./video-hosts";

/** `next.config.ts` repite la lista de orígenes (no puede importarla): esta prueba avisa si se separan. */
describe("CSP de la tienda y hosts de video", () => {
  it("media-src deja reproducir los archivos de cada prefijo permitido y frame-src, los dos proveedores", async () => {
    const rules = (await nextConfig.headers?.()) ?? [];
    const policy = rules
      .flatMap((rule) => rule.headers)
      .find((header) => header.key === "Content-Security-Policy")?.value;
    expect(policy).toBeDefined();
    const directive = (name: string) =>
      policy?.split("; ").find((part) => part.startsWith(`${name} `)) ?? "";

    const mediaSrc = directive("media-src").split(" ");
    for (const prefix of VIDEO_FILE_URL_PREFIXES)
      expect(mediaSrc).toContain(new URL(prefix).origin);
    expect(mediaSrc).toContain("'self'");
    expect(directive("frame-src").split(" ").slice(1)).toEqual([
      "https://www.youtube-nocookie.com",
      "https://player.vimeo.com",
    ]);
  });
});

describe("origen del almacenamiento de videos", () => {
  it("sale del prefijo permitido, sin repetir la referencia del proyecto, y es el de media-src de la tienda", async () => {
    expect(VIDEO_STORAGE_ORIGIN).toBe("https://sehqyucqizmfbfkphgpy.supabase.co");
    expect(
      VIDEO_FILE_URL_PREFIXES[0].startsWith(`${VIDEO_STORAGE_ORIGIN}/storage/v1/object/public/`),
    ).toBe(true);
    const rules = (await nextConfig.headers?.()) ?? [];
    const policy = rules
      .flatMap((rule) => rule.headers)
      .find((header) => header.key === "Content-Security-Policy")?.value;
    expect(policy?.split("; ")).toContain(`media-src 'self' ${VIDEO_STORAGE_ORIGIN}`);
    // La subida de archivos es del panel (src/proxy.ts): la tienda no se conecta al almacenamiento.
    expect(policy?.split("; ")).toContain("connect-src 'self'");
  });
});
