import { CONDITION_LABELS, type OrderableProductDto } from "@/modules/catalog";
import { calendarDate, cop } from "@/shared/kernel";

import type { OrderableProducts } from "../application/ports";
import type { OrderableProduct } from "../domain";

export interface CatalogOrderableProductsDependencies {
  /** Caso de uso público del catálogo `getOrderableProducts`. */
  readonly getOrderableProducts: (
    ids: readonly string[],
  ) => Promise<readonly OrderableProductDto[]>;
  /** URL pública de la ficha del producto. */
  readonly productUrl: (slug: string) => string;
}

/**
 * Capa anticorrupción entre catálogo y pedidos: traduce el contrato público del catálogo
 * al modelo que necesita un pedido. Es el único punto donde pedidos depende de catálogo.
 */
export function createCatalogOrderableProducts(
  deps: CatalogOrderableProductsDependencies,
): OrderableProducts {
  const toOrderable = (product: OrderableProductDto): OrderableProduct => ({
    productId: product.id,
    reference: product.reference,
    name: product.name,
    conditionLabel: CONDITION_LABELS[product.condition],
    isAvailable: product.status === "available",
    maxQuantity: product.maxOrderQuantity,
    unitPrice: cop(product.price.amount),
    regularUnitPrice: cop(product.price.regularAmount),
    offerEndsOn:
      product.price.offerEndsOn === null ? null : calendarDate(product.price.offerEndsOn),
    financingAccepted: product.financing.accepted,
    url: deps.productUrl(product.slug),
  });
  return {
    findForOrder: async (ids) => (await deps.getOrderableProducts(ids)).map(toOrderable),
  };
}
