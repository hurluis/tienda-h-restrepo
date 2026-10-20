import type { CategoryRepository, ProductRepository } from "../application/ports";
import type { Category, Product } from "../domain";

/**
 * Adaptadores en memoria de los puertos del catálogo.
 * Sirven para pruebas y para desarrollar sin base de datos (sin `DATABASE_URL`, ADR-0018).
 */
export function createInMemoryProductRepository(products: readonly Product[]): ProductRepository {
  const bySlug = new Map(products.map((product) => [product.slug, product]));
  const byId = new Map(products.map((product) => [product.id, product]));
  return {
    findAll: async () => products,
    findBySlug: async (slug) => bySlug.get(slug) ?? null,
    findByIds: async (ids) =>
      [...new Set(ids)].flatMap((id) => {
        const product = byId.get(id);
        return product === undefined ? [] : [product];
      }),
  };
}

export function createInMemoryCategoryRepository(
  categories: readonly Category[],
): CategoryRepository {
  const ordered = [...categories].sort((a, b) => a.position - b.position);
  return { findAll: async () => ordered };
}
