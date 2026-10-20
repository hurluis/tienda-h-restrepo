import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const cacheLife = vi.fn();
vi.mock("next/cache", () => ({ cacheLife }));
const findProductPhoto = vi.fn();
vi.mock("./container", () => ({ container: () => ({ catalog: { findProductPhoto } }) }));

const photos = await import("./photos");

const ID = "0f8fad5b-d9cb-469f-a165-70867728950e";

describe("fotos del panel para la ruta pública (ADR-0020)", () => {
  beforeEach(() => {
    findProductPhoto.mockReset();
  });

  it("lo que no es un uuid ni llega a la caché", async () => {
    for (const id of ["", "foto.webp", "../secreto", `${ID}x`]) {
      expect(await photos.findProductPhoto(id)).toBeNull();
    }
    expect(findProductPhoto).not.toHaveBeenCalled();
    expect(cacheLife).not.toHaveBeenCalled();
  });

  it("una foto guardada se cachea sin vencimiento, con el id en minúsculas", async () => {
    findProductPhoto.mockResolvedValue({
      content: new Uint8Array([1, 2, 3]),
      contentType: "image/webp",
    });
    const photo = await photos.findProductPhoto(ID.toUpperCase());
    expect(findProductPhoto).toHaveBeenCalledWith(ID);
    expect(photo?.contentType).toBe("image/webp");
    expect([...(photo?.content ?? [])]).toEqual([1, 2, 3]);
    expect(cacheLife).toHaveBeenCalledWith("max");
  });

  it("una que no existe se recuerda poco tiempo", async () => {
    findProductPhoto.mockResolvedValue(null);
    expect(await photos.findProductPhoto(ID)).toBeNull();
    expect(cacheLife).toHaveBeenCalledWith("minutes");
  });
});
