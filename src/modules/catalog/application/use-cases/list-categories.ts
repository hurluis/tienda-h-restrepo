import { collapseVariantGroups, isPubliclyVisible } from "../../domain";
import type { CategoryDto } from "../dto";
import { countByCategory } from "../mappers";

import type { CatalogDependencies } from "./dependencies";

/** Categorías con su conteo de productos visibles: menú, páginas de categoría y sitemap. */
export function makeListCategories({ products, categories }: Omit<CatalogDependencies, "clock">) {
  return async function listCategories(): Promise<readonly CategoryDto[]> {
    const [allProducts, allCategories] = await Promise.all([
      products.findAll(),
      categories.findAll(),
    ]);
    const visible = allProducts.filter(isPubliclyVisible);
    return countByCategory(allCategories, visible).map((category) => ({
      ...category,
      productCount: collapseVariantGroups(
        visible.filter(
          (product) =>
            allCategories.find((item) => item.id === product.categoryId)?.slug === category.slug,
        ),
      ).length,
    }));
  };
}
