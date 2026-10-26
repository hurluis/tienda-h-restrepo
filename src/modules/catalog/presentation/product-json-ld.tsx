import type { ProductDetailDto } from "../application";
import type { ProductCondition } from "../domain";

const ITEM_CONDITION: Record<ProductCondition, string> = {
  new: "https://schema.org/NewCondition",
  like_new: "https://schema.org/RefurbishedCondition",
  used: "https://schema.org/UsedCondition",
};

/**
 * Datos estructurados schema.org/Product para que Google muestre precio y disponibilidad (requisito N1).
 * Sin `VideoObject`: Google exige miniatura y fecha de publicación, y la tienda no las tiene sin pedírselas
 * a YouTube o Vimeo antes del clic (ADR-0021). La primera foto es la imagen principal.
 */
export function ProductJsonLd({
  product,
  url,
  siteUrl,
}: {
  product: ProductDetailDto;
  url: string;
  siteUrl: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.reference,
    description: product.description,
    image: product.images.map((image) => new URL(image.src, siteUrl).toString()),
    itemCondition: ITEM_CONDITION[product.condition],
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "COP",
      price: product.price.amount,
      ...(product.price.offerEndsOn !== null && { priceValidUntil: product.price.offerEndsOn }),
      availability:
        product.status === "available"
          ? "https://schema.org/InStock"
          : "https://schema.org/SoldOut",
    },
  };
  return (
    <script
      type="application/ld+json"
      // El contenido es JSON generado por nosotros; se escapa "<" para que no pueda cerrar la etiqueta.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
