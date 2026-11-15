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
  const condition = CONDITION_LABELS[product.condition];
  // Se busca «producto + ciudad»: el nombre va primero y la referencia, que identifica la unidad, al
  // final. La condición solo se nombra si no es nueva («reacondicionada» también se busca).
  const qualifier = product.condition === "new" ? "" : ` ${condition.toLocaleLowerCase("es-CO")}`;
  const suffix = `${qualifier} en ${STORE.city} · ${product.reference}`;
  const name = truncateWords(product.name, Math.max(20, 60 - suffix.length)) || product.name;
  const ending = ` ${condition}, ${formatCop(product.price.amount)} con IVA en ${STORE.city}. Pide por WhatsApp.`;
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
