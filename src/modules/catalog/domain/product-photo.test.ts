import { describe, expect, it } from "vitest";

import {
  detectPhotoType,
  parsePhotoId,
  PHOTO_MAX_BYTES,
  validateProductPhoto,
} from "./product-photo";

const bytes = (...values: number[]) => new Uint8Array(values);
const ascii = (text: string) => [...text].map((char) => char.charCodeAt(0));

const webp = bytes(...ascii("RIFF"), 0x24, 0, 0, 0, ...ascii("WEBP"), ...ascii("VP8 "));
const jpeg = bytes(0xff, 0xd8, 0xff, 0xe0, 0, 0x10);
const png = bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0);

describe("fotos del panel (sección 4.2, ADR-0020)", () => {
  it.each([
    [webp, "image/webp"],
    [jpeg, "image/jpeg"],
    [png, "image/png"],
  ] as const)("reconoce el tipo por los bytes mágicos: %s", (content, type) => {
    expect(detectPhotoType(content)).toBe(type);
    expect(validateProductPhoto(content, type)).toEqual({
      ok: true,
      value: { content, contentType: type },
    });
  });

  it("un RIFF que no es WebP (por ejemplo, un WAV) no es una foto", () => {
    const wav = bytes(...ascii("RIFF"), 0x24, 0, 0, 0, ...ascii("WAVE"));
    expect(detectPhotoType(wav)).toBeNull();
  });

  it("rechaza lo que no es WebP, JPEG ni PNG aunque se declare como imagen", () => {
    const gif = bytes(...ascii("GIF89a"));
    const html = bytes(...ascii("<svg onload=alert(1)>"));
    expect(validateProductPhoto(gif, "image/gif")).toEqual({
      ok: false,
      error: { code: "photo.unsupported_type" },
    });
    expect(validateProductPhoto(html, "image/png").ok).toBe(false);
  });

  it("el tipo declarado debe coincidir con la firma", () => {
    expect(validateProductPhoto(jpeg, "image/webp")).toEqual({
      ok: false,
      error: { code: "photo.unsupported_type" },
    });
    expect(validateProductPhoto(jpeg, " IMAGE/JPEG ").ok).toBe(true);
  });

  it("rechaza una foto vacía o de más de 1,5 MB", () => {
    expect(validateProductPhoto(new Uint8Array(), "image/png")).toEqual({
      ok: false,
      error: { code: "photo.empty" },
    });
    const large = new Uint8Array(PHOTO_MAX_BYTES + 1);
    large.set(jpeg);
    expect(validateProductPhoto(large, "image/jpeg")).toEqual({
      ok: false,
      error: { code: "photo.too_large", maxBytes: 1_572_864 },
    });
    const limit = new Uint8Array(PHOTO_MAX_BYTES);
    limit.set(jpeg);
    expect(validateProductPhoto(limit, "image/jpeg").ok).toBe(true);
  });

  it("el id de una foto es un uuid", () => {
    expect(parsePhotoId("0F8FAD5B-D9CB-469F-A165-70867728950E")).toEqual({
      ok: true,
      value: "0f8fad5b-d9cb-469f-a165-70867728950e",
    });
    expect(parsePhotoId("../../etc/passwd")).toEqual({
      ok: false,
      error: { code: "photo.invalid_id" },
    });
  });
});
