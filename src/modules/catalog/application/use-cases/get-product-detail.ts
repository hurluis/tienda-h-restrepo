import { businessDateOf } from "@/shared/kernel";

import {
  isAvailable,
  isPubliclyVisible,
  maxOrderQuantity,
  parseSlug,
  buildVariantSelector,
} from "../../domain";
import { compareForCatalog } from "../catalog-query";
import type { ProductDetailDto } from "../dto";
import { indexCategories, toSeoProductDto, toSummaryDto } from "../mappers";

import type { VariantGroupRepository } from "../ports";

import type { CatalogDependencies } from "./dependencies";

export const RELATED_PRODUCTS_LIMIT = 8;

/** Ficha de producto (requisitos C2, C3 y C14). `null` si no existe o está oculto. */
export function makeGetProductDetail({
  products,
  categories,
  clock,
  variantGroups,
}: CatalogDependencies & { readonly variantGroups: VariantGroupRepository }) {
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

    const group =
      product.variant === null
        ? undefined
        : (await variantGroups.findAll()).find((item) => item.id === product.variant!.groupId);
    const variantSelector =
      group === undefined ? [] : buildVariantSelector(group, product, visible);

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
      variantSelector,
      variantGroup:
        group === undefined
          ? null
          : {
              id: group.id,
              name: group.name,
              dimensions: group.dimensions,
              products: visible
                .filter((member) => member.variant?.groupId === group.id)
                .sort(
                  (a, b) => a.variant!.position - b.variant!.position || a.id.localeCompare(b.id),
                )
                .map((member) => toSeoProductDto(member, index, today)),
            },
      related,
    };
  };
}
