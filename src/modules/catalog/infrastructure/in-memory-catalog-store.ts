import { ok } from "@/shared/kernel";

import type {
  CategoryRepository,
  PhotoReader,
  PhotoStore,
  ProductEditor,
  ProductRepository,
} from "../application/ports";
import type { Category, PhotoId, Product, ProductPhoto } from "../domain";

import { createInMemoryCategoryRepository } from "./in-memory-repositories";

export interface InMemoryCatalogStore {
  readonly products: ProductRepository;
  readonly categories: CategoryRepository;
  readonly editor: ProductEditor;
  readonly photos: PhotoStore & PhotoReader;
}

const hex = (bytes: ArrayBuffer) =>
  [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

/**
 * Catálogo en memoria que el panel puede modificar: lo que guarda `editor` lo leen `products` y la
 * tienda. Es para desarrollar y para las pruebas de extremo a extremo sin base de datos (ADR-0020):
 * se pierde al reiniciar el proceso y no se comparte entre instancias. `photoSrc` arma la ruta pública
 * de cada foto a partir de su id.
 */
export function createInMemoryCatalogStore(
  initialProducts: readonly Product[],
  initialCategories: readonly Category[],
  { photoSrc }: { readonly photoSrc: (id: string) => string },
): InMemoryCatalogStore {
  const byId = new Map(initialProducts.map((product) => [product.id, product]));
  const photos = new Map<string, ProductPhoto>();
  const photoIdsByHash = new Map<string, string>();

  const products: ProductRepository = {
    findAll: async () => [...byId.values()],
    findBySlug: async (slug) => [...byId.values()].find((product) => product.slug === slug) ?? null,
    findByIds: async (ids) =>
      [...new Set(ids)].flatMap((id) => {
        const product = byId.get(id);
        return product === undefined ? [] : [product];
      }),
  };

  const editor: ProductEditor = {
    save: async (batch) => {
      for (const product of batch) byId.set(product.id, product);
      return ok(undefined);
    },
  };

  const photoStorage: PhotoStore & PhotoReader = {
    save: async (photo) => {
      // Como la base de datos: la misma foto (mismo sha256) se guarda una sola vez. `digest` no acepta
      // un búfer compartido, así que recibe una copia.
      const digest = hex(await crypto.subtle.digest("SHA-256", new Uint8Array(photo.content)));
      const id = photoIdsByHash.get(digest) ?? crypto.randomUUID();
      photoIdsByHash.set(digest, id);
      photos.set(id, photo);
      return ok({ src: photoSrc(id) });
    },
    find: async (id: PhotoId) => photos.get(id) ?? null,
  };

  return {
    products,
    categories: createInMemoryCategoryRepository(initialCategories),
    editor,
    photos: photoStorage,
  };
}
