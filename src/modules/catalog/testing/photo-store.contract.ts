import { describe, expect, it } from "vitest";

import { unwrap } from "@/shared/kernel";

import type { PhotoReader, PhotoStore } from "../application/ports";
import { parsePhotoId, type ProductPhoto } from "../domain";

export interface PhotoStorage {
  readonly store: PhotoStore;
  readonly reader: PhotoReader;
}

const SRC_PREFIX = "/pruebas/fotos/";

const photoSrc = (id: string) => `${SRC_PREFIX}${id}`;
const idOf = (src: string) => unwrap(parsePhotoId(src.slice(SRC_PREFIX.length)));

/** JPEG de prueba: la firma y unos bytes que lo distinguen. */
const jpeg = (...tail: number[]): ProductPhoto => ({
  content: new Uint8Array([0xff, 0xd8, 0xff, 0xe0, ...tail]),
  contentType: "image/jpeg",
});

/**
 * Contrato de `PhotoStore` y `PhotoReader` (memoria, PostgreSQL y dobles). `create` recibe cómo armar
 * la `src` a partir del id, como lo hará la raíz de composición con la ruta pública de fotos.
 */
export function describePhotoStoreContract(
  name: string,
  create: (photoSrc: (id: string) => string) => PhotoStorage | Promise<PhotoStorage>,
) {
  describe(`Contrato PhotoStore: ${name}`, () => {
    it("devuelve la src con el id de la foto, que se lee con el mismo contenido y tipo", async () => {
      const { store, reader } = await create(photoSrc);
      const photo = jpeg(1, 2, 3);
      const saved = await store.save(photo);
      if (!saved.ok) throw new Error("No se guardó la foto");
      expect(saved.value.src.startsWith(SRC_PREFIX)).toBe(true);
      const found = await reader.find(idOf(saved.value.src));
      expect(found?.contentType).toBe("image/jpeg");
      expect([...(found?.content ?? [])]).toEqual([...photo.content]);
    });

    it("la misma foto subida dos veces se guarda una sola vez; otra foto tiene otra src", async () => {
      const { store } = await create(photoSrc);
      const first = await store.save(jpeg(4, 5));
      const again = await store.save(jpeg(4, 5));
      const other = await store.save(jpeg(6));
      expect(again).toEqual(first);
      expect(other).not.toEqual(first);
    });

    it("find devuelve null si la foto no existe", async () => {
      const { reader } = await create(photoSrc);
      expect(
        await reader.find(idOf(`${SRC_PREFIX}7c9e6679-7425-40de-944b-e07fc1f90ae7`)),
      ).toBeNull();
    });
  });
}
