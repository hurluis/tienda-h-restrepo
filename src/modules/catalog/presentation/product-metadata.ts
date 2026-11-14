import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";
import { formatCop } from "@/shared/kernel";
import { pageMetadata, truncateWords } from "@/shared/seo/metadata";

import type { ProductDetailDto } from "../application";
import { CONDITION_LABELS } from "../domain";

type MetadataProduct = Pick<
  ProductDetailDto,
  "name" | "reference" | "condition" | "description" | "price" | "slug" | "image"
>;

export function productMetadata(product: MetadataProduct, siteUrl: string) {
  const suffix = ` · ${product.reference} · ${CONDITION_LABELS[product.condition]}`;
  // La referencia y la condición identifican la unidad; se acorta solo el nombre si no cabe.
  const name = truncateWords(product.name, Math.max(20, 60 - suffix.length)) || product.name;
  const ending = ` ${formatCop(product.price.amount)} con IVA en ${STORE.city}. Pide por WhatsApp.`;
  const description = truncateWords(product.description, 160 - ending.length);
  const lead =
    description.length < 120 - ending.length
      ? truncateWords(
          `${product.description} Consulta la ficha, las especificaciones y la disponibilidad del producto antes de comprar.`,
          160 - ending.length,
        )
      : description;
  return pageMetadata({
    siteUrl,
    path: routes.product(product.slug),
    title: `${name}${suffix}`,
    description: `${lead}${ending}`,
    image: product.image.src,
    imageAlt: product.image.alt,
  });
}
