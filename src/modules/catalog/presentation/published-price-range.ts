import { formatCop } from "@/shared/kernel";

import type { ProductSummaryDto } from "../application";

type PricedProduct = Pick<ProductSummaryDto, "condition" | "price">;

/** Resume los precios vigentes que ya calculó el servidor, sin interpretar marcas ni tipos de equipo. */
export function publishedPriceRange(products: readonly PricedProduct[]): string {
  const groups = [
    { label: "nuevos", items: products.filter((product) => product.condition === "new") },
    {
      label: "reacondicionados e importados de segunda",
      items: products.filter((product) => product.condition !== "new"),
    },
  ];
  const ranges = groups.flatMap(({ label, items }) => {
    if (items.length === 0) return [];
    const prices = items.map((product) => product.price.amount);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return [
      `${label} ${min === max ? `desde ${formatCop(min)}` : `de ${formatCop(min)} a ${formatCop(max)}`}`,
    ];
  });
  return ranges.length > 0 ? `Precios publicados con IVA: ${ranges.join("; ")}.` : "";
}
