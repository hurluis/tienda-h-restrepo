import { addDays, type CalendarDate, cop, unwrap } from "@/shared/kernel";

import {
  type Category,
  createProduct,
  createPromotion,
  parseCategoryId,
  parseProductId,
  parseProductReference,
  parseSlug,
  type Product,
  slugify,
} from "../../domain";

import { CATEGORY_SEED } from "./categories.seed";
import { PRODUCT_SEED, type ProductSeed } from "./products.seed";

const IMAGE_VIEWS = [
  { view: "front3q", label: "" },
  { view: "front", label: ", vista frontal" },
  { view: "side", label: ", vista lateral" },
] as const;

function toProduct(seed: ProductSeed, today: CalendarDate): Product {
  const price = cop(seed.price);
  const promotion =
    seed.promotion === null
      ? null
      : unwrap(
          createPromotion(
            price,
            { kind: "percentage", percent: seed.promotion.percent },
            { startsOn: null, endsOn: addDays(today, seed.promotion.forDays) },
            today,
          ),
        );
  return unwrap(
    createProduct({
      id: unwrap(parseProductId(seed.reference.toLowerCase())),
      reference: unwrap(parseProductReference(seed.reference)),
      slug: slugify(`${seed.name} ${seed.reference}`),
      name: seed.name,
      categoryId: unwrap(parseCategoryId(seed.category)),
      price,
      condition: seed.condition,
      conditionNotes: seed.conditionNotes,
      status: seed.status,
      description: seed.description,
      highlights: seed.highlights,
      specifications: seed.specifications,
      images: IMAGE_VIEWS.map(({ view, label }) => ({
        src: `/images/products/${seed.image}--${view}.webp`,
        alt: `${seed.name}${label}`,
      })),
      modelKey: seed.modelKey,
      promotion,
      featured:
        seed.featuredForDays === null
          ? null
          : {
              since: addDays(today, -seed.createdDaysAgo),
              until: addDays(today, seed.featuredForDays),
            },
      financing: seed.financing,
      createdOn: addDays(today, -seed.createdDaysAgo),
    }),
  );
}

/** Construye el catálogo de ejemplo validando cada producto con las reglas del dominio. */
export function buildSeedCatalog(today: CalendarDate): {
  products: Product[];
  categories: Category[];
} {
  return {
    categories: CATEGORY_SEED.map((category, index) => ({
      id: unwrap(parseCategoryId(category.slug)),
      slug: unwrap(parseSlug(category.slug)),
      name: category.name,
      position: index + 1,
      imageSrc: `/images/products/${category.image}--front3q.webp`,
    })),
    products: PRODUCT_SEED.map((seed) => toProduct(seed, today)),
  };
}
