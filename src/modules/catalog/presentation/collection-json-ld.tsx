import { JsonLd } from "@/shared/seo/json-ld";

import type { ProductSummaryDto } from "../application";

import { buildItemListJsonLd } from "./item-list-json-ld";

interface CollectionProps {
  readonly name: string;
  readonly url: string;
  readonly siteUrl: string;
  readonly products: readonly ProductSummaryDto[];
}

export function buildCollectionJsonLd({ name, url, siteUrl, products }: CollectionProps) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#coleccion`,
    name,
    url,
    mainEntity: buildItemListJsonLd(products, siteUrl, `${url}#productos`),
  };
}

export function CollectionJsonLd(props: CollectionProps) {
  return <JsonLd data={buildCollectionJsonLd(props)} />;
}
