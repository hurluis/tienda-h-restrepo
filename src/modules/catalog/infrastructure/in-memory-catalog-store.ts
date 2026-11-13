import { err, ok } from "@/shared/kernel";

import type {
  CategoryRepository,
  PhotoReader,
  PhotoStore,
  ProductEditor,
  ProductRepository,
  VariantGroupRepository,
  VariantGroupEditor,
} from "../application/ports";
import {
  createVariantGroup,
  validateVariantMembers,
  type Category,
  type PhotoId,
  type Product,
  type ProductPhoto,
  type VariantGroup,
} from "../domain";

import { createInMemoryCategoryRepository } from "./in-memory-repositories";

export interface InMemoryCatalogStore {
  readonly products: ProductRepository;
  readonly categories: CategoryRepository;
  readonly editor: ProductEditor;
  readonly photos: PhotoStore & PhotoReader;
  readonly variantGroups: VariantGroupRepository;
  readonly variantEditor: VariantGroupEditor;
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
  initialVariantGroups: readonly VariantGroup[] = [],
): InMemoryCatalogStore {
  const byId = new Map(initialProducts.map((product) => [product.id, product]));
  const groupsById = new Map(initialVariantGroups.map((group) => [group.id, group]));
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
      const future = new Map(byId);
      for (const product of batch) future.set(product.id, product);
      for (const product of batch) {
        if (product.variant === null) continue;
        const group = groupsById.get(product.variant.groupId);
        if (group === undefined) throw new Error("El grupo de variantes no existe");
        const members = [...future.values()].filter((item) => item.variant?.groupId === group.id);
        const checked = validateVariantMembers(group, members);
        if (!checked.ok) throw new Error(checked.error.code);
      }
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
    variantGroups: { findAll: async () => [...groupsById.values()] },
    variantEditor: {
      save: async (group, members) => {
        const checkedGroup = createVariantGroup(group);
        if (!checkedGroup.ok) return checkedGroup;
        const validated = validateVariantMembers(group, members);
        if (!validated.ok) return validated;
        if (
          members.some((member) => {
            const current = byId.get(member.id);
            return current?.variant && current.variant.groupId !== group.id;
          })
        )
          return err({ code: "variant.already_grouped" });
        for (const [id, product] of byId) {
          if (product.variant?.groupId === group.id) byId.set(id, { ...product, variant: null });
        }
        groupsById.set(group.id, group);
        for (const product of members) byId.set(product.id, product);
        return ok(undefined);
      },
      remove: async (id) => {
        groupsById.delete(id);
        for (const [productId, product] of byId) {
          if (product.variant?.groupId === id) byId.set(productId, { ...product, variant: null });
        }
        return ok(undefined);
      },
    },
  };
}
