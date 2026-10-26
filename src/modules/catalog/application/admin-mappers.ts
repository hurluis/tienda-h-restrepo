import type { CalendarDate } from "@/shared/kernel";

import {
  type Category,
  discountPercentOf,
  isFeaturedOn,
  isPromotionActive,
  type Product,
  quotePrice,
  videoPageUrl,
} from "../domain";

import type {
  AdminCategoryDto,
  AdminFeaturedDto,
  AdminProductDto,
  AdminProductSummaryDto,
  AdminPromotionDto,
} from "./admin-dto";
import type { CategoryIndex } from "./mappers";

export const toAdminCategoryDto = (category: Category): AdminCategoryDto => ({
  id: category.id,
  slug: category.slug,
  name: category.name,
});

function toPromotionDto(product: Product, today: CalendarDate): AdminPromotionDto | null {
  const { promotion } = product;
  if (promotion === null) return null;
  return {
    price: promotion.price,
    startsOn: promotion.startsOn,
    endsOn: promotion.endsOn,
    status:
      promotion.endsOn < today
        ? "ended"
        : isPromotionActive(promotion, today)
          ? "active"
          : "scheduled",
    discountPercent: discountPercentOf(product.price, promotion.price),
  };
}

const toFeaturedDto = (product: Product, today: CalendarDate): AdminFeaturedDto | null =>
  product.featured === null
    ? null
    : {
        since: product.featured.since,
        until: product.featured.until,
        ended: product.featured.until !== null && product.featured.until < today,
        onHome: isFeaturedOn(product, today),
      };

export function toAdminSummaryDto(
  product: Product,
  categories: CategoryIndex,
  today: CalendarDate,
): AdminProductSummaryDto {
  const [image] = product.images;
  // createProduct garantiza al menos una imagen; si falta, el dato guardado está corrupto.
  if (image === undefined) throw new Error(`El producto ${product.reference} no tiene imágenes`);
  return {
    id: product.id,
    reference: product.reference,
    slug: product.slug,
    name: product.name,
    category: { id: product.categoryId, name: categories.get(product.categoryId)?.name ?? "" },
    condition: product.condition,
    status: product.status,
    image,
    price: product.price,
    currentPrice: quotePrice(product, today).amount,
    promotion: toPromotionDto(product, today),
    featured: toFeaturedDto(product, today),
    financing: product.financing,
  };
}

export const toAdminProductDto = (
  product: Product,
  categories: CategoryIndex,
  today: CalendarDate,
): AdminProductDto => ({
  ...toAdminSummaryDto(product, categories, today),
  conditionNotes: product.conditionNotes,
  description: product.description,
  highlights: product.highlights,
  specifications: product.specifications,
  images: product.images,
  videos: product.videos.map((video) => ({ ...video, url: videoPageUrl(video) })),
  modelKey: product.modelKey,
  createdOn: product.createdOn,
});

/** Orden de la lista del panel: por categoría, como el menú, y dentro de ella por referencia. */
export function compareForAdmin(categories: CategoryIndex) {
  const position = (product: Product) =>
    categories.get(product.categoryId)?.position ?? Number.MAX_SAFE_INTEGER;
  return (a: Product, b: Product): number =>
    position(a) - position(b) || a.reference.localeCompare(b.reference);
}
