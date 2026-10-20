import { describe, expect, it, vi } from "vitest";

import { PHOTO_MAX_BYTES } from "../../domain";

import { encodePhoto, fitInSquare, photoFileName } from "./reduce-photo";

const blob = (type: string, size = 10) => new Blob([new Uint8Array(size)], { type });

describe("reducción de fotos en el navegador (ADR-0020)", () => {
  it("una foto horizontal queda a lo ancho y centrada en el cuadrado de 1200 px", () => {
    expect(fitInSquare(4000, 3000)).toEqual({ x: 0, y: 150, width: 1200, height: 900 });
  });

  it("una vertical queda a lo alto; una pequeña se amplía hasta el borde", () => {
    expect(fitInSquare(600, 1200)).toEqual({ x: 300, y: 0, width: 600, height: 1200 });
    expect(fitInSquare(300, 300)).toEqual({ x: 0, y: 0, width: 1200, height: 1200 });
  });

  it("codifica en WebP con calidad 0,85", async () => {
    const encode = vi.fn(async (type: string) => blob(type));
    const result = await encodePhoto(encode);
    expect(result?.type).toBe("image/webp");
    expect(encode).toHaveBeenCalledExactlyOnceWith("image/webp", 0.85);
  });

  it("si el navegador no codifica WebP (devuelve PNG), usa JPEG", async () => {
    const encode = vi.fn(async (type: string) => blob(type === "image/webp" ? "image/png" : type));
    expect((await encodePhoto(encode))?.type).toBe("image/jpeg");
    expect(encode).toHaveBeenLastCalledWith("image/jpeg", 0.85);
  });

  it("baja la calidad mientras la foto pase de 1,5 MB", async () => {
    const encode = vi.fn(async (type: string, quality: number) =>
      blob(type, quality > 0.8 ? PHOTO_MAX_BYTES + 1 : 100),
    );
    expect((await encodePhoto(encode))?.size).toBe(100);
    expect(encode.mock.calls.map(([, quality]) => quality)).toEqual([0.85, 0.72]);
  });

  it("si ni con la calidad más baja cabe, la entrega igual para que el servidor explique", async () => {
    const encode = vi.fn(async (type: string) => blob(type, PHOTO_MAX_BYTES + 1));
    expect((await encodePhoto(encode))?.size).toBe(PHOTO_MAX_BYTES + 1);
    expect(encode).toHaveBeenCalledTimes(3);
  });

  it("si el lienzo no se puede codificar, no hay foto", async () => {
    expect(await encodePhoto(async () => null)).toBeNull();
  });

  it("nombra el archivo con la extensión de su tipo", () => {
    expect(photoFileName(blob("image/webp"))).toBe("foto.webp");
    expect(photoFileName(blob("image/jpeg"))).toBe("foto.jpg");
  });
});
