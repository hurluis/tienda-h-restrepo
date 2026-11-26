import type { CalendarDate } from "@/shared/kernel";

import {
  type Category,
  type CategoryId,
  isAvailable,
  isUniquePiece,
  type Product,
  quotePrice,
} from "../domain";

import type {
  AvailabilityDto,
  CategoryDto,
  PriceDto,
  ProductSummaryDto,
  SeoProductDto,
} from "./dto";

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

export function toSeoProductDto(
  product: Product,
  categories: CategoryIndex,
  today: CalendarDate,
): SeoProductDto {
  return {
    ...toSummaryDto(product, categories, today),
    description: product.description,
    specifications: product.specifications,
    images: product.images,
    createdOn: product.createdOn,
    ...(product.updatedOn !== undefined && { updatedOn: product.updatedOn }),
    variant: product.variant,
  };
}

/** Más reciente primero; a igual fecha, por referencia, para que el resultado no dependa del repositorio. */
const byNewest = (a: Product, b: Product): number =>
  b.createdOn.localeCompare(a.createdOn) || a.reference.localeCompare(b.reference);

/**
 * Categorías en orden, con la cantidad de productos visibles de cada una. La foto del círculo del inicio
 * es la que tenga la categoría; si no tiene, la foto principal de su producto visible más reciente, y
 * `null` si no tiene productos visibles (la presentación pone un ícono).
 */
export function countByCategory(
  categories: readonly Category[],
  visibleProducts: readonly Product[],
): CategoryDto[] {
  return categories.map((category) => {
    const inCategory = visibleProducts.filter((product) => product.categoryId === category.id);
    const [latest] = [...inCategory].sort(byNewest);
    return {
      slug: category.slug,
      name: category.name,
      imageSrc: category.imageSrc ?? latest?.images[0]?.src ?? null,
      productCount: inCategory.length,
    };
  });
}
