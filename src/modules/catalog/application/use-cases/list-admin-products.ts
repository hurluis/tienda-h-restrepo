import { businessDateOf } from "@/shared/kernel";

import type { ProductStatus } from "../../domain";
import type { AdminProductListDto } from "../admin-dto";
import { compareForAdmin, toAdminCategoryDto, toAdminSummaryDto } from "../admin-mappers";
import { type AdminProductQuery, filterAdminProducts } from "../admin-product-query";
import { indexCategories } from "../mappers";

import type { CatalogDependencies } from "./dependencies";

/**
 * Lista del panel (A7): todos los productos, también los ocultos, con búsqueda por nombre o referencia
 * sin tildes y filtros por categoría, estado y condición. Los conteos son de todo el catálogo.
 *
 * ponytail: filtra en memoria, como el catálogo público; sirve hasta unos miles de productos.
 */
export function makeListAdminProducts({ products, categories, clock }: CatalogDependencies) {
  return async function listAdminProducts(
    query: AdminProductQuery = {},
  ): Promise<AdminProductListDto> {
    const today = businessDateOf(clock.now());
    const [allProducts, allCategories] = await Promise.all([
      products.findAll(),
      categories.findAll(),
    ]);
    const index = indexCategories(allCategories);
    const rows = [...allProducts]
      .sort(compareForAdmin(index))
      .map((product) => toAdminSummaryDto(product, index, today));
    const count = (status: ProductStatus) => rows.filter((row) => row.status === status).length;
    return {
      items: filterAdminProducts(rows, query),
      counts: {
        available: count("available"),
        sold_out: count("sold_out"),
        hidden: count("hidden"),
      },
      onSaleCount: rows.filter((row) => row.currentPrice < row.price).length,
      categories: allCategories.map(toAdminCategoryDto),
      today,
    };
  };
}
