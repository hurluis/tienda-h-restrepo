import { absoluteUrl, routes } from "@/shared/config/routes";
import { JsonLd } from "@/shared/seo/json-ld";

import type { ProductSummaryDto } from "../application";

export function buildItemListJsonLd(
  products: readonly ProductSummaryDto[],
  siteUrl: string,
  id: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": id,
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: product.name,
      url: absoluteUrl(siteUrl, routes.product(product.slug)),
    })),
  };
}

export function ItemListJsonLd({
  products,
  siteUrl,
  id,
}: {
  products: readonly ProductSummaryDto[];
  siteUrl: string;
  id: string;
}) {
  return <JsonLd data={buildItemListJsonLd(products, siteUrl, id)} />;
}
