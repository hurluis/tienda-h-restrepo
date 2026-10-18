import type { ReactNode } from "react";

import type { ProductSummaryDto } from "../application";

import { ProductCard } from "./product-card";
import styles from "./product-grid.module.css";

/**
 * Grilla de tarjetas. `renderAction`: botón de cada tarjeta, lo compone la capa web.
 * `columns={5}`: cinco por fila en escritorio y solo las seis primeras en celular ("Recién llegados").
 * `eagerCount`: cuántas imágenes cargar de inmediato; solo si la grilla está arriba de la página.
 */
export function ProductGrid({
  products,
  label,
  renderAction,
  columns = 4,
  eagerCount = 0,
}: {
  products: readonly ProductSummaryDto[];
  label: string;
  renderAction?: (product: ProductSummaryDto) => ReactNode;
  columns?: 4 | 5;
  eagerCount?: number;
}) {
  return (
    <ul className={`${styles.grid} ${columns === 5 ? styles.five : ""}`} aria-label={label}>
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            action={renderAction?.(product)}
            eager={index < eagerCount}
          />
        </li>
      ))}
    </ul>
  );
}
