import { err, ok } from "@/shared/kernel";

import type {
  CategoryRepository,
  PhotoReader,
  PhotoStore,
  ProductEditor,
  ProductRepository,
} from "../application/ports";
import type { Category, PhotoId, Product, ProductPhoto } from "../domain";

/**
 * Dobles de prueba de los puertos del catálogo para probar casos de uso sin infraestructura.
 * Cumplen los mismos contratos que los adaptadores reales (ver `*.contract.ts`).
 */
export const productsFake = (products: readonly Product[]): ProductRepository => ({
  findAll: async () => products,
  findBySlug: async (slug) => products.find((product) => product.slug === slug) ?? null,
  findByIds: async (ids) =>
    [...new Set(ids)].flatMap((id) => products.filter((product) => product.id === id)),
});

export const categoriesFake = (categories: readonly Category[]): CategoryRepository => ({
  findAll: async () => [...categories].sort((a, b) => a.position - b.position),
});

/**
 * Catálogo que se puede escribir: lo que guarda `editor` lo vuelve a leer `products`. `saves` registra
 * cada llamada, para comprobar que un cambio a varios productos es una sola escritura.
 */
export function writableCatalogFake(initial: readonly Product[]) {
  const byId = new Map(initial.map((product) => [product.id, product]));
  const saves: (readonly Product[])[] = [];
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
      saves.push(batch);
      for (const product of batch) byId.set(product.id, product);
      return ok(undefined);
    },
  };
  return { products, editor, saves };
}

/** Editor que la base rechaza: la sesión del panel venció. */
export const rejectingEditor: ProductEditor = {
  save: async () => err({ code: "catalog_write.unauthorized" }),
};

/** Fotos en memoria; la misma foto dos veces da la misma `src`, como la base de datos. */
export function photosFake(photoSrc: (id: string) => string): PhotoStore & PhotoReader {
  const photos = new Map<string, ProductPhoto>();
  const idsByContent = new Map<string, string>();
  return {
    save: async (photo) => {
      const key = `${photo.contentType}:${photo.content.join(",")}`;
      const id =
        idsByContent.get(key) ?? `00000000-0000-4000-8000-${String(photos.size).padStart(12, "0")}`;
      idsByContent.set(key, id);
      photos.set(id, photo);
      return ok({ src: photoSrc(id) });
    },
    find: async (id: PhotoId) => photos.get(id) ?? null,
  };
}
