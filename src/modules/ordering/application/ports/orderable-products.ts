import type { OrderableProduct } from "../../domain";

/**
 * Puerto hacia el catálogo. Entrega los productos con el precio vigente calculado en el servidor:
 * el precio nunca viene del navegador (sección 2.5).
 */
export interface OrderableProducts {
  findForOrder(productIds: readonly string[]): Promise<readonly OrderableProduct[]>;
}
