import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { ProductDetailDto } from "../application";

import { ProductJsonLd } from "./product-json-ld";

const product: ProductDetailDto = {
  id: "tn-401",
  slug: "toner-tn-401",
  reference: "TN-401",
  name: "Tóner </script><script>alert(1)</script>",
  category: { slug: "suministros", name: "Tóner y suministros" },
  condition: "like_new",
  isUniquePiece: true,
  status: "available",
  image: { src: "/images/products/toner-black--front3q.webp", alt: "Tóner" },
  images: [{ src: "/images/products/toner-black--front3q.webp", alt: "Tóner" }],
  price: {
    amount: 245_700,
    regularAmount: 289_000,
    onSale: true,
    savings: 43_300,
    discountPercent: 15,
    offerEndsOn: "2026-10-31",
  },
  financing: { accepted: false, note: "" },
  description: "Tóner negro.",
  highlights: [],
  specifications: [],
  conditionNotes: "",
  maxOrderQuantity: 1,
  alternatives: [],
  related: [],
};

describe("ProductJsonLd", () => {
  it("publica precio, moneda, condición y vigencia de la oferta en schema.org", () => {
    const { container } = render(
      <ProductJsonLd
        product={product}
        url="https://tienda.test/producto/toner-tn-401"
        siteUrl="https://tienda.test"
      />,
    );
    const json = JSON.parse(container.querySelector("script")?.textContent ?? "{}");
    expect(json).toMatchObject({
      "@type": "Product",
      sku: "TN-401",
      itemCondition: "https://schema.org/RefurbishedCondition",
      image: ["https://tienda.test/images/products/toner-black--front3q.webp"],
      offers: {
        priceCurrency: "COP",
        price: 245_700,
        priceValidUntil: "2026-10-31",
        availability: "https://schema.org/InStock",
      },
    });
  });

  it("escapa '<' para que un nombre no pueda cerrar la etiqueta script", () => {
    const { container } = render(
      <ProductJsonLd product={product} url="u" siteUrl="https://tienda.test" />,
    );
    const html = container.innerHTML;
    expect(html).not.toContain("</script><script>");
    expect(html).toContain("\\u003c/script>");
  });
});
