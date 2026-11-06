import Image from "next/image";
import Link from "next/link";

import type { PurchasableProductDto } from "@/modules/catalog";
import type { CartViewLine } from "@/modules/ordering";
import { ConditionBadge, displayName, PriceTag } from "@/modules/catalog/presentation";
import { RemoveFromCartButton } from "@/modules/ordering/presentation";
import { changeCartQuantityAction, removeFromCartAction } from "@/server/actions/cart-actions";
import { getCartProducts, getCartView } from "@/server/cart";
import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";
import { formatCop } from "@/shared/kernel";
import { Badge } from "@/shared/ui/badge";
import { ButtonLink } from "@/shared/ui/button";
import { CardIcon, CartIcon, MinusIcon, PlusIcon } from "@/shared/ui/icons";
import { PaymentNotice } from "@/shared/ui/payment-notice";

import page from "../../_components/page.module.css";
import styles from "../cart.module.css";

import { SendCartButton } from "./send-cart-button";

/** Línea del dominio (cantidad, precio, disponibilidad) con lo que muestra el catálogo (foto, nombre). */
interface CartItemProps {
  readonly line: CartViewLine;
  readonly product: PurchasableProductDto;
}

function QuantityStepper({ line: { quantity }, product }: CartItemProps) {
  return (
    <form action={changeCartQuantityAction} className={styles.stepper}>
      <input type="hidden" name="productId" value={product.id} />
      <button
        type="submit"
        name="quantity"
        value={quantity - 1}
        disabled={quantity <= 1}
        aria-label={`Una unidad menos de ${product.name}`}
      >
        <MinusIcon />
      </button>
      <output aria-label={`Cantidad de ${product.name}`}>{quantity}</output>
      <button
        type="submit"
        name="quantity"
        value={quantity + 1}
        disabled={quantity >= product.maxOrderQuantity}
        aria-label={`Una unidad más de ${product.name}`}
      >
        <PlusIcon />
      </button>
    </form>
  );
}

function CartItem({ line, product }: CartItemProps) {
  const href = routes.product(product.slug);
  return (
    <article className={styles.item}>
      <Link href={href} className={styles.media} tabIndex={-1} aria-hidden>
        <Image src={product.image.src} alt="" width={120} height={120} sizes="120px" />
      </Link>
      <div className={styles.itemBody}>
        <h2>
          <Link href={href}>{displayName(product.name)}</Link>
        </h2>
        <div className={styles.meta}>
          <ConditionBadge condition={product.condition} />
          {product.financing.accepted && (
            <Badge tone="neutral" icon={<CardIcon />}>
              Financiamiento
            </Badge>
          )}
          <span>Ref. {product.reference}</span>
        </div>
        {!line.isAvailable && (
          <p className={styles.warning}>Este producto se agotó y no se incluirá en el pedido.</p>
        )}
        <div className={styles.row}>
          <PriceTag price={product.price} />
          <div className={styles.controls}>
            {product.isUniquePiece ? (
              <span className={styles.pill}>Pieza única</span>
            ) : (
              <QuantityStepper line={line} product={product} />
            )}
            <RemoveFromCartButton
              action={removeFromCartAction}
              productId={product.id}
              productName={product.name}
              className={styles.remove}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

/** Lista y resumen del carrito; lee la cookie, así que va dentro de `<Suspense>`. */
export async function CartContent() {
  // A la vez: cada una es una consulta a la base y las dos salen de la cookie.
  const [view, cartProducts] = await Promise.all([getCartView(), getCartProducts()]);
  const products = new Map(cartProducts.map((product) => [product.id, product]));
  const items = view.lines.flatMap((line) => {
    const product = products.get(line.productId);
    return product === undefined ? [] : [{ line, product }];
  });
  if (items.length === 0) {
    return (
      <div className={page.empty}>
        <CartIcon className={styles.emptyIcon} />
        <h1>Tu carrito está vacío</h1>
        <p>Agrega productos del catálogo y envía el pedido completo por WhatsApp.</p>
        <ButtonLink href={routes.catalog()}>Ver el catálogo</ButtonLink>
      </div>
    );
  }
  return (
    <>
      <div className={page.head}>
        <h1>Carrito</h1>
        <p>{items.length === 1 ? "1 producto" : `${items.length} productos`}</p>
      </div>
      <div className={styles.layout}>
        <div className={styles.list}>
          {items.map((item) => (
            <CartItem key={item.product.id} {...item} />
          ))}
          <Link href={routes.catalog()} className={styles.continue}>
            Seguir comprando
          </Link>
        </div>
        <aside className={styles.summary} aria-labelledby="summary-title">
          <h2 id="summary-title">Resumen del pedido</h2>
          {items
            .filter(({ line }) => line.isAvailable)
            .map(({ line, product }) => (
              <p key={product.id} className={styles.summaryRow}>
                <span>
                  {line.quantity} x {product.reference}
                </span>
                <span className={styles.amount}>{formatCop(line.subtotal)}</span>
              </p>
            ))}
          <p className={`${styles.summaryRow} ${styles.total}`}>
            <span>Total estimado</span>
            <span className={styles.amount}>{formatCop(view.total)}</span>
          </p>
          <p className={styles.note}>
            Confirmamos disponibilidad, entrega y financiamiento por WhatsApp.
          </p>
          <SendCartButton disabled={view.orderItems.length === 0} />
          <PaymentNotice>{STORE.paymentNotice}</PaymentNotice>
        </aside>
      </div>
    </>
  );
}
