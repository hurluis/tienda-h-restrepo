import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";
import { formatCop } from "@/shared/kernel";
import { pageMetadata, truncateSentences, truncateWords } from "@/shared/seo/metadata";

import type { ProductDetailDto } from "../application";
import { CONDITION_LABELS } from "../domain";

type MetadataProduct = Pick<
  ProductDetailDto,
  "name" | "reference" | "condition" | "description" | "price" | "slug" | "image"
>;

export function productMetadata(product: MetadataProduct, siteUrl: string) {
  const name = product.name.replace(/\s+/g, " ").trim();
  const condition = CONDITION_LABELS[product.condition];
  const qualifier = product.condition === "new" ? "" : ` ${condition.toLocaleLowerCase("es-CO")}`;
  const location = ` en ${STORE.city}`;
  const title =
    [`${name}${qualifier}${location}`, `${name}${location}`, name].find(
      (candidate) => candidate.length <= 60,
    ) ?? `${truncateWords(name, 60 - location.length)}${location}`;
  const text = product.description.replace(/\s+/g, " ").trim();
  const lead = text.toLocaleLowerCase("es-CO").startsWith(name.toLocaleLowerCase("es-CO"))
    ? text
    : `${name}${text === "" ? "." : `: ${text}`}`;
  // La identidad de la variante tiene prioridad: solo se reserva un cierre que deje caber su nombre.
  const ending =
    [
      ` ${condition}, ${formatCop(product.price.amount)} con IVA en ${STORE.city}. Pide por WhatsApp.`,
      ` ${condition}, ${formatCop(product.price.amount)} con IVA en ${STORE.city}.`,
      ` ${condition} en ${STORE.city}.`,
      ` En ${STORE.city}.`,
    ].find((candidate) => name.length + 2 + candidate.length <= 155) ?? "";
  const description = truncateSentences(lead, 155 - ending.length).replace(/:$/, ".");
  return pageMetadata({
    siteUrl,
    path: routes.product(product.slug),
    title,
    description: `${description}${ending}`,
    image: product.image.src,
    imageAlt: product.image.alt,
  });
}
