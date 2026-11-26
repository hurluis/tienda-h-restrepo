import { CATEGORY_COPY, CATEGORY_SEARCH_NAMES } from "@/shared/config/category-copy";
import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";
import {
  hasSearchParameters,
  pageMetadata,
  truncateSentences,
  truncateWords,
  type SeoSearchParams,
} from "@/shared/seo/metadata";

import type { CategoryDto } from "../application";

export function categoryMetadata(category: CategoryDto, params: SeoSearchParams, siteUrl: string) {
  const name = CATEGORY_SEARCH_NAMES[category.slug] ?? category.name;
  const location = ` en ${STORE.city}`;
  const branded = `${name}${location} | ${STORE.name}`;
  const title =
    branded.length <= 60 ? branded : `${truncateWords(name, 60 - location.length)}${location}`;
  const fallback = `${name} en ${STORE.city}. Consulta precios con IVA y disponibilidad en cada ficha. Haz tu pedido por WhatsApp o visita la tienda.`;
  const copy = CATEGORY_COPY[category.slug];
  const lead =
    copy !== undefined &&
    CATEGORY_SEARCH_NAMES[category.slug] !== undefined &&
    !copy.toLocaleLowerCase("es-CO").startsWith(name.toLocaleLowerCase("es-CO"))
      ? `${name}: ${copy}`
      : (copy ?? fallback);
  // Una frase completa si deja una descripción útil; si la primera es muy corta, se sigue por palabras.
  const sentences = truncateSentences(lead, 155);
  const description = sentences.length >= 100 ? sentences : truncateWords(lead, 155);
  return pageMetadata({
    siteUrl,
    path: routes.category(category.slug),
    title,
    description,
    imageAlt: `${name} en ${STORE.city} | ${STORE.name}`,
    index: category.productCount > 0 && !hasSearchParameters(params),
  });
}
