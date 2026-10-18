import type { ProductSummaryDto } from "@/modules/catalog";
import { AddToCartButton } from "@/modules/ordering/presentation";
import { addToCartAction } from "@/server/actions/cart-actions";
import { availabilityChatLink } from "@/server/whatsapp";
import { buttonClass } from "@/shared/ui/button";

/**
 * Botón de cada tarjeta: "Agregar al carrito" si está disponible. Sin el cuadrito de WhatsApp
 * (corrección del cliente). Si está agotado, "Preguntar" abre WhatsApp con la referencia.
 */
export async function CardAction({ product }: { product: ProductSummaryDto }) {
  if (product.status === "available") {
    return (
      <AddToCartButton
        action={addToCartAction}
        productId={product.id}
        uniquePiece={product.isUniquePiece}
      />
    );
  }
  const href = await availabilityChatLink({
    name: product.name,
    reference: product.reference,
    slug: product.slug,
  });
  return (
    <a
      className={buttonClass({ variant: "outline", block: true, size: "sm" })}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      Preguntar
    </a>
  );
}

export const renderCardAction = (product: ProductSummaryDto) => <CardAction product={product} />;
