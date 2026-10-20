import { businessDateOf } from "@/shared/kernel";

import { parseProductId } from "../../domain";
import type { AdminCatalogContextDto, AdminProductDto } from "../admin-dto";
import { toAdminCategoryDto, toAdminProductDto } from "../admin-mappers";
import { indexCategories } from "../mappers";

import type { CatalogDependencies } from "./dependencies";

/** Producto completo para el editor del panel, también si está oculto. `null` si no existe. */
export function makeGetAdminProduct({ products, categories, clock }: CatalogDependencies) {
  return async function getAdminProduct(id: string): Promise<AdminProductDto | null> {
    const parsed = parseProductId(id);
    if (!parsed.ok) return null;
    const [[product], allCategories] = await Promise.all([
      products.findByIds([parsed.value]),
      categories.findAll(),
    ]);
    if (product === undefined) return null;
    return toAdminProductDto(product, indexCategories(allCategories), businessDateOf(clock.now()));
  };
}

/** Categorías y el día de hoy en Colombia para los formularios del panel (crear, editar, descuentos). */
export function makeGetAdminCatalogContext({
  categories,
  clock,
}: Pick<CatalogDependencies, "categories" | "clock">) {
  return async function getAdminCatalogContext(): Promise<AdminCatalogContextDto> {
    return {
      categories: (await categories.findAll()).map(toAdminCategoryDto),
      today: businessDateOf(clock.now()),
    };
  };
}
