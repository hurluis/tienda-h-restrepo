import { describe, expect, it } from "vitest";

import nextConfig from "../../../next.config";

import { VIDEO_FILE_URL_PREFIXES } from "./video-hosts";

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
