import { describe, expect, it } from "vitest";

import { err } from "@/shared/kernel";

import type { PhotoStore } from "../ports";
import { photosFake } from "../../testing/in-memory-ports";

import { makeFindProductPhoto, makeUploadProductPhoto } from "./product-photos";

const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 1, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
const photoSrc = (id: string) => `/fotos/${id}`;

describe("fotos del panel (A2, ADR-0020)", () => {
  it("valida la foto y devuelve la src con la que se guarda en el producto", async () => {
    const photos = photosFake(photoSrc);
    const upload = makeUploadProductPhoto({ photoStore: photos });
    const result = await upload({ bytes: webp, contentType: "image/webp" });
    expect(result).toEqual({
      ok: true,
      value: { src: "/fotos/00000000-0000-4000-8000-000000000000" },
    });
    const find = makeFindProductPhoto({ photoReader: photos });
    expect(await find("00000000-0000-4000-8000-000000000000")).toEqual({
      content: webp,
      contentType: "image/webp",
    });
  });

  it("no guarda lo que no es una foto válida", async () => {
    const saved: unknown[] = [];
    const photoStore: PhotoStore = {
      save: async (photo) => {
        saved.push(photo);
        return err({ code: "catalog_write.unauthorized" });
      },
    };
    const upload = makeUploadProductPhoto({ photoStore });
    expect(await upload({ bytes: webp, contentType: "image/png" })).toEqual({
      ok: false,
      error: { code: "photo.unsupported_type" },
    });
    expect(saved).toEqual([]);
  });

  it("si la base rechaza la sesión, lo informa", async () => {
    const upload = makeUploadProductPhoto({
      photoStore: { save: async () => err({ code: "catalog_write.unauthorized" }) },
    });
    expect(await upload({ bytes: webp, contentType: "image/webp" })).toEqual({
      ok: false,
      error: { code: "catalog_write.unauthorized" },
    });
  });

  it.each(["../secreto", "", "123"])("solo busca ids con forma de uuid: %j", async (id) => {
    const find = makeFindProductPhoto({ photoReader: photosFake(photoSrc) });
    expect(await find(id)).toBeNull();
  });
});
