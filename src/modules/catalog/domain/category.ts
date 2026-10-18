import type { CategoryId, Slug } from "./identifiers";

export interface Category {
  readonly id: CategoryId;
  readonly slug: Slug;
  readonly name: string;
  /** Orden en menús y en el catálogo. */
  readonly position: number;
  /** Foto de los círculos de categoría del inicio. */
  readonly imageSrc: string | null;
}
