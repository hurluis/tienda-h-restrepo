import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { PANEL_SESSION_COOKIE } from "@/server/panel-cookie";
import { panelRoutes } from "@/shared/config/panel-routes";
import { VIDEO_FILE_URL_PREFIXES, VIDEO_STORAGE_ORIGIN } from "@/shared/config/video-hosts";

import { proxy } from "./proxy";

const panelRequest = () =>
  new NextRequest(`https://tienda.test${panelRoutes.product("mf-4501")}`, {
    headers: { cookie: `${PANEL_SESSION_COOKIE}=una-sesion` },
  });

const directive = (policy: string, name: string) =>
  policy.split("; ").find((part) => part.startsWith(`${name} `));

describe("CSP del panel (ADR-0020, ADR-0023)", () => {
  const policy = proxy(panelRequest()).headers.get("content-security-policy") ?? "";

  it("deja subir el video al almacenamiento de la tienda y verlo en la vista previa, y a ningún otro lado", () => {
    expect(VIDEO_STORAGE_ORIGIN).toBe(new URL(VIDEO_FILE_URL_PREFIXES[0]).origin);
    expect(directive(policy, "connect-src")).toBe(`connect-src 'self' ${VIDEO_STORAGE_ORIGIN}`);
    expect(directive(policy, "media-src")).toBe(`media-src 'self' ${VIDEO_STORAGE_ORIGIN}`);
    expect(policy.split(VIDEO_STORAGE_ORIGIN)).toHaveLength(3);
  });

  it("no abre nada más: sin reproductores de terceros, ni imágenes, ni marcos, ni formularios externos", () => {
    expect(policy).toContain("default-src 'self'");
    expect(directive(policy, "frame-src")).toBeUndefined();
    expect(directive(policy, "img-src")).toBe("img-src 'self' data: blob:");
    expect(directive(policy, "form-action")).toBe("form-action 'self'");
    expect(directive(policy, "frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(policy).not.toMatch(/youtube|vimeo/);
    expect(directive(policy, "script-src")).toMatch(
      /^script-src 'self' 'nonce-[^']+' 'strict-dynamic'/,
    );
  });

  it("sigue siendo no indexable y sin caché", () => {
    const response = proxy(panelRequest());
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });
});
