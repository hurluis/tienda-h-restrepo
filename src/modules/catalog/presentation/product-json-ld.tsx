import { absoluteUrl, routes } from "@/shared/config/routes";
import { JsonLd } from "@/shared/seo/json-ld";

import type { ProductDetailDto, SeoProductDto } from "../application";
import type { ProductCondition } from "../domain";

import { productGroupId, variantProperties } from "./product-schema";

const ITEM_CONDITION: Record<ProductCondition, string> = {
  new: "https://schema.org/NewCondition",
  like_new: "https://schema.org/RefurbishedCondition",
  used: "https://schema.org/UsedCondition",
};

type StructuredProduct = Pick<
  ProductDetailDto,
  | "slug"
  | "name"
  | "reference"
  | "description"
  | "images"
  | "specifications"
  | "condition"
  | "category"
  | "price"
  | "status"
>;

/** Sin reseñas, políticas de envío ni VideoObject: no hay datos confirmados que los respalden. */
export function buildProductJsonLd(
  product: StructuredProduct,
  url: string,
  siteUrl: string,
  variant: SeoProductDto["variant"] = null,
) {
  const specification = (label: string) =>
    product.specifications.find((item) => item.label.trim().toLocaleLowerCase("es-CO") === label)
      ?.value;
  const brand = specification("marca");
  const model = specification("modelo");
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#producto`,
    url,
    name: product.name,
    sku: product.reference,
    description: product.description,
    category: product.category.name,
    ...(brand && { brand: { "@type": "Brand", name: brand } }),
    ...(model && { model }),
    image: product.images.map((image) => new URL(image.src, siteUrl).toString()),
    itemCondition: ITEM_CONDITION[product.condition],
    ...(variant !== null && {
      isVariantOf: { "@id": productGroupId(siteUrl, variant.groupId) },
      ...variantProperties(variant.options),
    }),
    offers: {
      "@type": "Offer",
      url,
      seller: { "@id": absoluteUrl(siteUrl, `${routes.home()}#negocio`) },
      // Se puede comprar en la tienda física de Medellín: responde a «<producto> en Medellín».
      availableAtOrFrom: { "@id": absoluteUrl(siteUrl, `${routes.home()}#negocio`) },
      priceCurrency: "COP",
      price: product.price.amount,
      ...(product.price.offerEndsOn !== null && { priceValidUntil: product.price.offerEndsOn }),
      itemCondition: ITEM_CONDITION[product.condition],
      availability:
        product.status === "available"
          ? "https://schema.org/InStock"
          : "https://schema.org/SoldOut",
    },
  };
}

export function ProductJsonLd({
  product,
  url,
  siteUrl,
}: {
  product: ProductDetailDto;
  url: string;
  siteUrl: string;
}) {
  const variant = product.variantGroup?.products.find(
    (member) => member.id === product.id,
  )?.variant;
  return <JsonLd data={buildProductJsonLd(product, url, siteUrl, variant)} />;
}
