import { absoluteUrl, routes } from "@/shared/config/routes";
import { JsonLd } from "@/shared/seo/json-ld";

import type { SeoVariantGroupDto } from "../application";

import { buildProductJsonLd } from "./product-json-ld";
import { productGroupId, schemaDimension } from "./product-schema";

export function buildProductGroupJsonLd(group: SeoVariantGroupDto, siteUrl: string) {
  const additionalProperty = group.dimensions
    .filter((dimension) => schemaDimension(dimension) === undefined)
    .map((name) => ({
      "@type": "PropertyValue",
      name,
      value: [
        ...new Set(
          group.products.flatMap((product) => {
            const value = product.variant?.options[name];
            return value === undefined ? [] : [value];
          }),
        ),
      ],
    }));
  return {
    "@context": "https://schema.org",
    "@type": "ProductGroup",
    "@id": productGroupId(siteUrl, group.id),
    name: group.name,
    productGroupID: group.id,
    variesBy: group.dimensions.map((name) => {
      const property = schemaDimension(name);
      return property === undefined ? name : `https://schema.org/${property}`;
    }),
    ...(additionalProperty.length > 0 && { additionalProperty }),
    hasVariant: group.products.map((product) =>
      buildProductJsonLd(
        product,
        absoluteUrl(siteUrl, routes.product(product.slug)),
        siteUrl,
        product.variant,
      ),
    ),
  };
}

export function ProductGroupJsonLd({
  group,
  siteUrl,
}: {
  group: SeoVariantGroupDto;
  siteUrl: string;
}) {
  return <JsonLd data={buildProductGroupJsonLd(group, siteUrl)} />;
}
