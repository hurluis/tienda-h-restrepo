import type { ReactNode } from "react";

import type { ProductSummaryDto } from "@/modules/catalog";
import { ProductGrid } from "@/modules/catalog/presentation";

import { renderCardAction } from "../../_components/card-action";

/** La misma lista y acciones de compra para el catálogo y las colecciones sin filtros. */
export function CatalogProducts({
  products,
  emptyContent,
}: {
  products: readonly ProductSummaryDto[];
  emptyContent?: ReactNode;
}) {
  return products.length > 0 ? (
    <ProductGrid
      products={products}
      label="Resultados del catálogo"
      renderAction={renderCardAction}
      eagerCount={4}
    />
  ) : (
    emptyContent
  );
}
