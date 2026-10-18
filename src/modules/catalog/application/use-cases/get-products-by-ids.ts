import { businessDateOf } from "@/shared/kernel";

import { isPubliclyVisible, maxOrderQuantity, parseProductId, type ProductId } from "../../domain";
import type { PurchasableProductDto } from "../dto";
import { indexCategories, toSummaryDto } from "../mappers";

import type { CatalogDependencies } from "./dependencies";

/**
 * Productos pedidos por id, con precio vigente y cantidad máxima (carrito). Devuelve los visibles
 * en el mismo orden de `ids`; los ocultos, inexistentes o con id inválido se omiten.
 */
export function makeGetProductsByIds({ products, categories, clock }: CatalogDependencies) {
  return async function getProductsByIds(
    ids: readonly string[],
  ): Promise<readonly PurchasableProductDto[]> {
    const validIds = ids.flatMap((id): ProductId[] => {
      const parsed = parseProductId(id);
      return parsed.ok ? [parsed.value] : [];
    });
    if (validIds.length === 0) return [];
    const today = businessDateOf(clock.now());
    const [found, allCategories] = await Promise.all([
      products.findByIds(validIds),
      categories.findAll(),
    ]);
    const index = indexCategories(allCategories);
    const byId = new Map(found.filter(isPubliclyVisible).map((product) => [product.id, product]));
    return validIds.flatMap((id) => {
      const product = byId.get(id);
      return product === undefined
        ? []
        : [{ ...toSummaryDto(product, index, today), maxOrderQuantity: maxOrderQuantity(product) }];
    });
  };
}
