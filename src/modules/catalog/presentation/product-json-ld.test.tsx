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
  image: { src: "/images/productos/impresora-led-ricoh-p-502/01.webp", alt: "Tóner" },
  images: [{ src: "/images/productos/impresora-led-ricoh-p-502/01.webp", alt: "Tóner" }],
  videos: [],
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
  variantSelector: [],
  variantGroup: null,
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
      image: ["https://tienda.test/images/productos/impresora-led-ricoh-p-502/01.webp"],
      offers: {
        priceCurrency: "COP",
        price: 245_700,
        priceValidUntil: "2026-10-31",
        availability: "https://schema.org/InStock",
      },
    });
  });

  it("cada condición usa su valor de schema.org y la imagen principal es la primera foto", () => {
    const conditionOf = (condition: ProductDetailDto["condition"]) => {
      const { container } = render(
        <ProductJsonLd
          product={{
            ...product,
            condition,
            images: [
              { src: "/images/productos/impresora-led-ricoh-p-502/01.webp", alt: "Frente" },
              { src: "/images/productos/impresora-led-ricoh-p-502/02.webp", alt: "Lateral" },
            ],
          }}
          url="u"
          siteUrl="https://tienda.test"
        />,
      );
      return JSON.parse(container.querySelector("script")?.textContent ?? "{}");
    };
    expect(conditionOf("new").itemCondition).toBe("https://schema.org/NewCondition");
    expect(conditionOf("like_new").itemCondition).toBe("https://schema.org/RefurbishedCondition");
    const used = conditionOf("used");
    expect(used.itemCondition).toBe("https://schema.org/UsedCondition");
    expect(used.image[0]).toBe(
      "https://tienda.test/images/productos/impresora-led-ricoh-p-502/01.webp",
    );
  });

  it("no publica VideoObject ni direcciones de videos aunque la ficha los tenga", () => {
    const { container } = render(
      <ProductJsonLd
        product={{
          ...product,
          videos: [{ kind: "youtube", source: "M7lc1UVf-VE", title: "Demostración" }],
        }}
        url="u"
        siteUrl="https://tienda.test"
      />,
    );
    const text = container.querySelector("script")?.textContent ?? "";
    expect(text).not.toContain("VideoObject");
    expect(text).not.toContain("M7lc1UVf-VE");
    expect(JSON.parse(text).video).toBeUndefined();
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
