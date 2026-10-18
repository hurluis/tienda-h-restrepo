import type { CategoryRepository, ProductRepository } from "../application/ports";
import type { Category, Product } from "../domain";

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
