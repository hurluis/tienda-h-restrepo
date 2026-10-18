import type { Product, ProductId, Slug } from "../../domain";

/**
 * Puerto de lectura de productos. Lo implementa la infraestructura (memoria hoy, base de datos después).
 * Devuelve todos los productos, también los ocultos: decidir qué ve el público es una regla de negocio
 * y vive en los casos de uso, no en el repositorio.
 */
export interface ProductRepository {
  findAll(): Promise<readonly Product[]>;
  findBySlug(slug: Slug): Promise<Product | null>;
  findByIds(ids: readonly ProductId[]): Promise<readonly Product[]>;
}
