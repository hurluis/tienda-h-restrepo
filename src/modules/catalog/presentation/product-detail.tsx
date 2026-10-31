import Link from "next/link";
import type { ReactNode } from "react";

import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";
import { calendarDate, formatCop, formatLongDate } from "@/shared/kernel";
import { Badge } from "@/shared/ui/badge";
import {
  AlertIcon,
  CardIcon,
  CheckIcon,
  ClockIcon,
  ShieldIcon,
  StoreIcon,
  WhatsAppIcon,
} from "@/shared/ui/icons";

import type { ProductDetailDto } from "../application";
import { CONDITION_DESCRIPTIONS, CONDITION_LABELS } from "../domain";

import { catalogHref } from "./catalog-href";
import { ConditionBadge } from "./condition-badge";
import { displayName } from "./display-name";
import { PriceTag } from "./price-tag";
import styles from "./product-detail.module.css";
import { ProductGallery } from "./product-gallery";

/**
 * Ficha de producto del prototipo aprobado (requisitos C2, C3, C14, C17 a C19). `action` es la
 * compra que compone la capa web (cantidad, "Pedir por WhatsApp", "Agregar al carrito" o, si está
 * agotado, "Preguntar por WhatsApp"); la ficha no sabe cómo se registra un pedido.
 * En celular el orden es: fotos, título, compra, detalles y especificaciones.
 */
export function ProductDetail({
  product,
  action,
}: {
  product: ProductDetailDto;
  action: ReactNode;
}) {
  const soldOut = product.status === "sold_out";
  const offerEndsOn = product.price.offerEndsOn;
  return (
    <div className={styles.pdp}>
      <div className={styles.main}>
        <div className={styles.top}>
          <div className={styles.gallery}>
            {/* Con otra condición del mismo equipo la galería empieza de cero (diapositiva, video, panel). */}
            <ProductGallery
              key={product.slug}
              title={displayName(product.name)}
              images={product.images}
              videos={product.videos}
            />
          </div>
          <div className={styles.info}>
            <div className={styles.head}>
              <div className={styles.badges}>
                <ConditionBadge condition={product.condition} />
                {product.financing.accepted && (
                  <Badge tone="neutral" icon={<CardIcon />}>
                    Acepta financiamiento
                  </Badge>
                )}
                {product.price.onSale && !soldOut && (
                  <Badge tone="discount">-{product.price.discountPercent} %</Badge>
                )}
              </div>
              <h1 className={styles.title}>{displayName(product.name)}</h1>
              <p className={styles.meta}>
                <span>Ref. {product.reference}</span>
                <Link href={catalogHref({ categories: [product.category.slug] })}>
                  {product.category.name}
                </Link>
                {product.isUniquePiece && <span>Pieza única</span>}
              </p>
              <p className={`${styles.state} ${soldOut ? styles.stateOut : styles.stateOk}`}>
                {soldOut ? <AlertIcon /> : <CheckIcon />}
                {soldOut
                  ? "Agotado"
                  : product.isUniquePiece
                    ? "Disponible: 1 unidad"
                    : "Disponible"}
              </p>
            </div>

            <div className={styles.more}>
              {product.condition !== "new" && (
                <div className={`${styles.conditionBox} ${styles[product.condition]}`}>
                  <strong>Estado del equipo: {CONDITION_LABELS[product.condition]}</strong>
                  <span>{product.conditionNotes || CONDITION_DESCRIPTIONS[product.condition]}</span>
                </div>
              )}

              {product.alternatives.length > 1 && (
                <nav className={styles.variants} aria-labelledby="variants-title">
                  <h2 id="variants-title">
                    Condición: <span>{CONDITION_LABELS[product.condition]}</span>
                  </h2>
                  <ul>
                    {product.alternatives.map((alternative) => (
                      <li key={alternative.slug}>
                        <Link
                          href={routes.product(alternative.slug)}
                          className={styles.variant}
                          aria-current={alternative.isCurrent ? "page" : undefined}
                        >
                          <strong>{CONDITION_LABELS[alternative.condition]}</strong>
                          {alternative.status === "sold_out" ? (
                            <span>Agotado</span>
                          ) : (
                            <span className={styles.variantPrice}>
                              {formatCop(alternative.price.amount)}
                            </span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}

              <section className={styles.about} aria-labelledby="about-title">
                <h2 id="about-title">Sobre este artículo</h2>
                <ul>
                  {[product.description, ...product.highlights]
                    .filter(Boolean)
                    .map((line, index) => (
                      <li key={`${index}-${line}`}>{line}</li>
                    ))}
                </ul>
              </section>
            </div>
          </div>
        </div>

        {product.specifications.length > 0 && (
          <section className={styles.specs} aria-labelledby="specs-title">
            <h2 id="specs-title">Especificaciones</h2>
            <table>
              <tbody>
                {product.specifications.map((spec, index) => (
                  <tr key={`${index}-${spec.label}`}>
                    <th scope="row">{spec.label}</th>
                    <td>{spec.value}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">Condición</th>
                  <td>{CONDITION_LABELS[product.condition]}</td>
                </tr>
                <tr>
                  <th scope="row">Referencia</th>
                  <td>{product.reference}</td>
                </tr>
              </tbody>
            </table>
          </section>
        )}
      </div>

      <aside className={styles.buybox} aria-label="Comprar">
        {soldOut ? (
          <>
            <p className={`${styles.state} ${styles.stateOut} ${styles.stateLarge}`}>
              <AlertIcon />
              Agotado
            </p>
            <p className={styles.soldOutText}>
              {product.isUniquePiece
                ? "Este equipo ya se vendió. Pregúntanos por uno igual o similar."
                : "Pronto vuelve a llegar. Pregúntanos por la fecha."}
            </p>
          </>
        ) : (
          <>
            {product.price.onSale && offerEndsOn !== null && (
              <p className={styles.deal}>
                <Badge tone="discount">-{product.price.discountPercent} %</Badge>
                <span>
                  <ClockIcon />
                  Oferta hasta el {formatLongDate(calendarDate(offerEndsOn))}
                </span>
              </p>
            )}
            <PriceTag price={{ ...product.price, offerEndsOn: null }} size="detail" />
            {product.financing.accepted && (
              <div className={styles.financing}>
                <CardIcon />
                <span>
                  <strong>Acepta financiamiento</strong>
                  {product.financing.note || "Consulta las condiciones por WhatsApp."}
                </span>
              </div>
            )}
          </>
        )}
        {action}
        <ul className={styles.trust}>
          <li>
            <WhatsAppIcon />
            <span>El mensaje llega con el nombre, la referencia y el precio del producto.</span>
          </li>
          <li>
            <StoreIcon />
            <span>Puedes verlo en la tienda de {STORE.city} antes de comprar.</span>
          </li>
          <li>
            <ShieldIcon />
            <span>Antes de comprar te confirmamos por WhatsApp el estado y la garantía.</span>
          </li>
        </ul>
      </aside>
    </div>
  );
}
