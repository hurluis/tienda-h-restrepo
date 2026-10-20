import { normalizeForSearch } from "@/shared/kernel";

import type { ProductCondition, ProductStatus } from "../domain";

import type { AdminProductSummaryDto } from "./admin-dto";

/** Búsqueda y filtros de la lista del panel (A7). Todos combinables; un campo ausente no filtra. */
export interface AdminProductQuery {
  /** Nombre o referencia, sin importar tildes ni mayúsculas. */
  readonly search?: string;
  readonly categoryId?: string;
  readonly status?: ProductStatus;
  readonly condition?: ProductCondition;
}

const words = (text: string): string[] =>
  normalizeForSearch(text)
    .split(/[\s,;]+/)
    .filter(Boolean);

/**
 * Filtro de la lista del panel. Trabaja sobre la fila ya armada para que el navegador filtre al
 * escribir, sin ir al servidor, con la misma regla que el caso de uso.
 */
export function matchesAdminQuery(item: AdminProductSummaryDto, query: AdminProductQuery): boolean {
  const wanted = words(query.search ?? "");
  const text = wanted.length > 0 ? normalizeForSearch(`${item.name} ${item.reference}`) : "";
  return (
    (query.categoryId === undefined || item.category.id === query.categoryId) &&
    (query.status === undefined || item.status === query.status) &&
    (query.condition === undefined || item.condition === query.condition) &&
    wanted.every((word) => text.includes(word))
  );
}

export const filterAdminProducts = <T extends AdminProductSummaryDto>(
  items: readonly T[],
  query: AdminProductQuery,
): T[] => items.filter((item) => matchesAdminQuery(item, query));
