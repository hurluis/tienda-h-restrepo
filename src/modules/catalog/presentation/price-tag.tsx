import type { CSSProperties } from "react";

import {
  calendarDate,
  formatCop,
  formatInteger,
  formatLongDate,
  formatShortDate,
} from "@/shared/kernel";
import { ClockIcon } from "@/shared/ui/icons";

import type { PriceDto } from "../application";

import styles from "./price-tag.module.css";

/**
 * Precio al estilo retail: signo pequeño y cifra grande; con oferta, precio anterior tachado,
 * "Ahorras" y la fecha de fin (requisitos C17 y C18).
 */
export function PriceTag({
  price,
  size = "card",
  fit = false,
}: {
  price: PriceDto;
  size?: "card" | "detail" | "hero";
  /** La cifra se encoge solo si no cabe en el ancho que le da su contenedor (tarjetas angostas). */
  fit?: boolean;
}) {
  const endsOn = price.offerEndsOn === null ? null : calendarDate(price.offerEndsOn);
  const figure = formatInteger(price.amount);
  return (
    <div
      className={`${styles.price} ${styles[size]} ${fit ? styles.fit : ""}`}
      style={fit ? ({ "--price-chars": figure.length } as CSSProperties) : undefined}
    >
      <p className={styles.amount}>
        <span className={styles.currency} aria-hidden>
          $
        </span>
        <span className="sr-only">Precio: {formatCop(price.amount)}</span>
        <span aria-hidden>{figure}</span>
      </p>
      {price.onSale && (
        <p className={styles.was}>
          <s aria-label={`Precio anterior: ${formatCop(price.regularAmount)}`}>
            {formatCop(price.regularAmount)}
          </s>
          <span className={styles.savings}>Ahorras {formatCop(price.savings)}</span>
        </p>
      )}
      {endsOn !== null && (
        <p className={styles.deal}>
          <ClockIcon />
          Oferta hasta el {size === "card" ? formatShortDate(endsOn) : formatLongDate(endsOn)}
        </p>
      )}
    </div>
  );
}
