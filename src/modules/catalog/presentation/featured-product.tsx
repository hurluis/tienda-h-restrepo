import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { routes } from "@/shared/config/routes";
import { Badge } from "@/shared/ui/badge";
import { ButtonLink } from "@/shared/ui/button";
import { CardIcon, StarIcon } from "@/shared/ui/icons";

import type { FeaturedProductDto } from "../application";

import { productImageAlt } from "./product-image-alt";
import { ConditionBadge } from "./condition-badge";
import { displayName } from "./display-name";
import styles from "./featured-product.module.css";
import { PriceTag } from "./price-tag";

/**
 * Producto destacado a pantalla grande (sección 2.4): se ve como un producto, no como un anuncio.
 * `action` recibe el botón de pedido que compone la capa web.
 */
export function FeaturedProduct({
  product,
  action,
}: {
  product: FeaturedProductDto;
  action: ReactNode;
}) {
  return (
    <article className={styles.featured} aria-labelledby="featured-title">
      <div className={styles.media}>
        <div className={styles.top}>
          <Badge tone="featured" icon={<StarIcon />}>
            Destacado
          </Badge>
          {product.price.onSale && (
            <Badge tone="discount">-{product.price.discountPercent} %</Badge>
          )}
        </div>
        {/* La foto también lleva a la ficha, como en el prototipo; el teclado usa "Ver detalles". */}
        <Link
          href={routes.product(product.slug)}
          className={styles.image}
          tabIndex={-1}
          aria-hidden
        >
          <Image
            src={product.image.src}
            alt={productImageAlt(product.name, product.image.alt)}
            fill
            // Ancho medido: en celular, la pantalla menos márgenes y relleno (82 %, hasta 420 px).
            sizes="(min-width: 1024px) 560px, (min-width: 500px) 420px, 82vw"
            loading="eager"
            fetchPriority="high"
          />
        </Link>
      </div>
      <div className={styles.body}>
        <div className={styles.badges}>
          <ConditionBadge condition={product.condition} />
          {product.financing.accepted && (
            <Badge tone="neutral" icon={<CardIcon />}>
              Acepta financiamiento
            </Badge>
          )}
        </div>
        <h2 id="featured-title" className={styles.title}>
          {displayName(product.name)}
        </h2>
        <p className={styles.description}>{product.description}</p>
        <ul className={styles.highlights}>
          {product.highlights.slice(0, 3).map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
        <PriceTag price={product.price} size="hero" />
        <div className={styles.cta}>
          {action}
          <ButtonLink href={routes.product(product.slug)} variant="outline" size="lg" block>
            Ver detalles
          </ButtonLink>
        </div>
        <p className={styles.note}>Ref. {product.reference}</p>
      </div>
    </article>
  );
}
