import { businessDateOf } from "@/shared/kernel";

import { isPubliclyVisible, maxOrderQuantity, parseProductId, type ProductId } from "../../domain";
import type { OrderableProductDto } from "../dto";
import { toAvailabilityDto, toPriceDto } from "../mappers";

import type { CatalogDependencies } from "./dependencies";

/**
 * Precio y disponibilidad vigentes para armar un pedido, calculados en el servidor (sección 2.5).
 * Los productos ocultos o inexistentes no se devuelven. El orden del resultado no está garantizado.
 */
export function makeGetOrderableProducts({
  products,
  clock,
}: Pick<CatalogDependencies, "products" | "clock">) {
  return async function getOrderableProducts(
    ids: readonly string[],
  ): Promise<readonly OrderableProductDto[]> {
    const validIds = ids.flatMap((id): ProductId[] => {
      const parsed = parseProductId(id);
      return parsed.ok ? [parsed.value] : [];
    });
    if (validIds.length === 0) return [];
    const today = businessDateOf(clock.now());
    const found = await products.findByIds(validIds);
    return found.filter(isPubliclyVisible).map((product) => ({
      id: product.id,
      slug: product.slug,
      reference: product.reference,
      name: product.name,
      condition: product.condition,
      status: toAvailabilityDto(product),
      maxOrderQuantity: maxOrderQuantity(product),
      price: toPriceDto(product, today),
      financing: product.financing,
    }));
  };
}
