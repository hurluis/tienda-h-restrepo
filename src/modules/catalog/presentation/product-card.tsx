import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { routes } from "@/shared/config/routes";
import { Badge } from "@/shared/ui/badge";
import { CardIcon } from "@/shared/ui/icons";
import { LinkPending } from "@/shared/ui/link-pending";

import type { ProductSummaryDto } from "../application";

import { productImageAlt } from "./product-image-alt";
import { ConditionBadge } from "./condition-badge";
import { displayName } from "./display-name";
import { PriceTag } from "./price-tag";
import styles from "./product-card.module.css";

/**
 * Tarjeta de producto del catálogo y del inicio (prototipo aprobado). `action` es el botón que
 * compone la capa web ("Agregar al carrito" o "Preguntar" si está agotado); la tarjeta no sabe de
 * carritos ni de WhatsApp. `eager`: carga la imagen de inmediato (solo las primeras visibles).
 */
export function ProductCard({
  product,
  action,
  eager = false,
}: {
  product: ProductSummaryDto;
  action?: ReactNode;
  eager?: boolean;
}) {
  const soldOut = product.status === "sold_out";
  return (
    <article className={`${styles.card} ${soldOut ? styles.soldOut : ""}`}>
      <div className={styles.media}>
        <Image
          src={product.image.src}
          alt={productImageAlt(product.name, product.image.alt)}
          fill
          sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
          loading={eager ? "eager" : "lazy"}
        />
        {product.price.onSale && !soldOut && (
          <span className={styles.corner}>
            <Badge tone="discount">-{product.price.discountPercent} %</Badge>
          </span>
        )}
        {soldOut && (
          <span className={styles.center}>
            <Badge tone="soldOut">Agotado</Badge>
          </span>
        )}
      </div>
      <div className={styles.badges}>
        <ConditionBadge condition={product.condition} />
        {product.financing.accepted && (
          <Badge tone="neutral" icon={<CardIcon />}>
            Financiamiento
          </Badge>
        )}
      </div>
      <h3 className={styles.title}>
        <Link href={routes.product(product.slug)}>
          {displayName(product.name)}
          <LinkPending />
        </Link>
      </h3>
      <p className={styles.reference}>
        Ref. {product.reference}
        {product.isUniquePiece ? " · Pieza única" : ""}
      </p>
      {product.hasMoreOptions && <p className={styles.reference}>Más opciones</p>}
      <div className={styles.price}>
        {soldOut ? <p className={styles.state}>Agotado</p> : <PriceTag price={product.price} fit />}
      </div>
      {action !== undefined && <div className={styles.actions}>{action}</div>}
    </article>
  );
}
