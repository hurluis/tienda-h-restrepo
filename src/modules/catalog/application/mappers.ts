import type { CalendarDate } from "@/shared/kernel";

import {
  type Category,
  type CategoryId,
  isAvailable,
  isUniquePiece,
  type Product,
  quotePrice,
} from "../domain";

import type { AvailabilityDto, CategoryDto, PriceDto, ProductSummaryDto } from "./dto";

export type CategoryIndex = ReadonlyMap<CategoryId, Category>;

export const indexCategories = (categories: readonly Category[]): CategoryIndex =>
  new Map(categories.map((category) => [category.id, category]));

export const toAvailabilityDto = (product: Product): AvailabilityDto =>
  isAvailable(product) ? "available" : "sold_out";

export function toPriceDto(product: Product, today: CalendarDate): PriceDto {
  const quote = quotePrice(product, today);
  return {
    amount: quote.amount,
    regularAmount: quote.regularAmount,
    onSale: quote.onSale,
    savings: quote.savings,
    discountPercent: quote.discountPercent,
    offerEndsOn: quote.offerEndsOn,
  };
}

/** Solo para productos visibles: el estado `hidden` nunca sale del módulo. */
export function toSummaryDto(
  product: Product,
  categories: CategoryIndex,
  today: CalendarDate,
): ProductSummaryDto {
  const category = categories.get(product.categoryId);
  const [image] = product.images;
  // createProduct garantiza al menos una imagen; si falta, el dato guardado está corrupto.
  if (image === undefined) throw new Error(`El producto ${product.reference} no tiene imágenes`);
  return {
    id: product.id,
    slug: product.slug,
    reference: product.reference,
    name: product.name,
    category: { slug: category?.slug ?? "", name: category?.name ?? "" },
    condition: product.condition,
    isUniquePiece: isUniquePiece(product),
    status: toAvailabilityDto(product),
    image,
    price: toPriceDto(product, today),
    financing: product.financing,
  };
}

/** Categorías en orden, con la cantidad de productos visibles de cada una. */
export function countByCategory(
  categories: readonly Category[],
  visibleProducts: readonly Product[],
): CategoryDto[] {
  return categories.map((category) => ({
    slug: category.slug,
    name: category.name,
    imageSrc: category.imageSrc,
    productCount: visibleProducts.filter((product) => product.categoryId === category.id).length,
  }));
}
