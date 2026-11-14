import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";
import {
  hasSearchParameters,
  pageMetadata,
  truncateWords,
  type SeoSearchParams,
} from "@/shared/seo/metadata";

import type { CategoryDto } from "../application";

export function categoryMetadata(category: CategoryDto, params: SeoSearchParams, siteUrl: string) {
  const suffix = ` en ${STORE.city} | ${STORE.name}`;
  const name = truncateWords(category.name, 60 - suffix.length);
  const ending = ` en ${STORE.city}. Consulta precios con IVA y disponibilidad en cada ficha. Haz tu pedido por WhatsApp o visita la tienda.`;
  const description = `${truncateWords(category.name, 160 - ending.length)}${ending}`;
  return pageMetadata({
    siteUrl,
    path: routes.category(category.slug),
    title: `${name}${suffix}`,
    description,
    imageAlt: `${category.name} en ${STORE.city} | ${STORE.name}`,
    index: category.productCount > 0 && !hasSearchParameters(params),
  });
}
