import { businessDateOf } from "@/shared/kernel";

import {
  isAvailable,
  isPubliclyVisible,
  maxOrderQuantity,
  parseSlug,
  PRODUCT_CONDITIONS,
} from "../../domain";
import { compareForCatalog } from "../catalog-query";
import type { ProductDetailDto } from "../dto";
import { indexCategories, toAvailabilityDto, toPriceDto, toSummaryDto } from "../mappers";

import type { CatalogDependencies } from "./dependencies";

export const RELATED_PRODUCTS_LIMIT = 8;

/** Ficha de producto (requisitos C2, C3 y C14). `null` si no existe o está oculto. */
export function makeGetProductDetail({ products, categories, clock }: CatalogDependencies) {
  return async function getProductDetail(slug: string): Promise<ProductDetailDto | null> {
    const parsedSlug = parseSlug(slug);
    if (!parsedSlug.ok) return null;
    const product = await products.findBySlug(parsedSlug.value);
    if (product === null || !isPubliclyVisible(product)) return null;

    const today = businessDateOf(clock.now());
    const [allProducts, allCategories] = await Promise.all([
      products.findAll(),
      categories.findAll(),
    ]);
    const index = indexCategories(allCategories);
    const visible = allProducts.filter(isPubliclyVisible);

    // Solo las condiciones que la tienda ofrece hoy: una agotada no se muestra como opción, salvo la que se está viendo.
    const sameModel =
      product.modelKey === null
        ? []
        : visible.filter(
            (other) =>
              other.modelKey === product.modelKey &&
              (other.id === product.id || isAvailable(other)),
          );
    const alternatives =
      sameModel.length > 1
        ? sameModel
            .sort(
              (a, b) =>
                PRODUCT_CONDITIONS.indexOf(a.condition) - PRODUCT_CONDITIONS.indexOf(b.condition),
            )
            .map((other) => ({
              slug: other.slug,
              condition: other.condition,
              status: toAvailabilityDto(other),
              price: toPriceDto(other, today),
              isCurrent: other.id === product.id,
            }))
        : [];

    const related = visible
      .filter(
        (other) =>
          other.categoryId === product.categoryId && other.id !== product.id && isAvailable(other),
      )
      .sort(compareForCatalog("relevance", index, today))
      .slice(0, RELATED_PRODUCTS_LIMIT)
      .map((other) => toSummaryDto(other, index, today));

    return {
      ...toSummaryDto(product, index, today),
      description: product.description,
      highlights: product.highlights,
      specifications: product.specifications,
      images: product.images,
      videos: product.videos,
      conditionNotes: product.conditionNotes,
      maxOrderQuantity: maxOrderQuantity(product),
      alternatives,
      related,
    };
  };
}
