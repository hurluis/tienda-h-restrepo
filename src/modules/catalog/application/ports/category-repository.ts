import type { Category } from "../../domain";

export interface CategoryRepository {
  /** Categorías ordenadas por `position`. */
  findAll(): Promise<readonly Category[]>;
}
