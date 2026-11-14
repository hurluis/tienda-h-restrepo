import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { SeoProductDto, SeoVariantGroupDto } from "../application";

import { CollectionJsonLd, buildCollectionJsonLd } from "./collection-json-ld";
import { ItemListJsonLd, buildItemListJsonLd } from "./item-list-json-ld";
import { ProductGroupJsonLd, buildProductGroupJsonLd } from "./product-group-json-ld";
import { ProductJsonLd, buildProductJsonLd } from "./product-json-ld";

const site = "https://tienda.test";
const product: SeoProductDto = {
  id: "p1",
  slug: "impresora",
  reference: "IMP-1",
  name: "Impresora",
  category: { slug: "impresoras", name: "Impresoras" },
  condition: "new",
  isUniquePiece: false,
  status: "available",
  image: { src: "/a.webp", alt: "Impresora de frente" },
  images: [
    { src: "/a.webp", alt: "Impresora de frente" },
    { src: "https://fotos.test/b.webp", alt: "Impresora lateral" },
  ],
  price: {
    amount: 200000,
    regularAmount: 200000,
    onSale: false,
    savings: 0,
    discountPercent: 0,
    offerEndsOn: null,
  },
  financing: { accepted: false, note: "" },
  description: "Impresora láser",
  specifications: [
    { label: " MARCA ", value: "Ricoh" },
    { label: "Modelo", value: "P 502" },
  ],
  createdOn: "2026-10-01",
  variant: { groupId: "g1", options: { Color: "Negro", Capacidad: "500 hojas" }, position: 0 },
};
const group: SeoVariantGroupDto = {
  id: "g1",
  name: "Impresora por color y capacidad",
  dimensions: ["Color", "Capacidad"],
  products: [
    product,
    {
      ...product,
      id: "p2",
      slug: "impresora-blanca",
      status: "sold_out",
      reference: "IMP-2",
      variant: { groupId: "g1", options: { Color: "Blanco", Capacidad: "500 hojas" }, position: 1 },
    },
  ],
};

describe("constructores de JSON-LD del catálogo", () => {
  it("publica hechos de la ficha, condición, modelo, marca, vendedor e imágenes absolutas", () => {
    const json = buildProductJsonLd(product, `${site}/producto/impresora`, site, product.variant);
    expect(json).toMatchObject({
      "@type": "Product",
      "@id": `${site}/producto/impresora#producto`,
      url: `${site}/producto/impresora`,
      category: "Impresoras",
      model: "P 502",
      brand: { "@type": "Brand", name: "Ricoh" },
      image: [`${site}/a.webp`, "https://fotos.test/b.webp"],
      isVariantOf: { "@id": `${site}/#grupo-g1` },
      color: "Negro",
      offers: {
        seller: { "@id": `${site}/#negocio` },
        price: 200000,
        priceCurrency: "COP",
        itemCondition: "https://schema.org/NewCondition",
        availability: "https://schema.org/InStock",
      },
    });
    expect(json.offers).not.toHaveProperty("priceValidUntil");
    // Un modelo no es necesariamente el número de pieza del fabricante.
    expect(json).not.toHaveProperty("mpn");
    for (const unsupported of [
      "review",
      "aggregateRating",
      "shippingDetails",
      "hasMerchantReturnPolicy",
    ]) {
      expect(JSON.stringify(json)).not.toContain(unsupported);
    }
    const withoutSpecifications = buildProductJsonLd(
      { ...product, specifications: [], status: "sold_out" },
      "u",
      site,
    );
    expect(withoutSpecifications).not.toHaveProperty("brand");
    expect(withoutSpecifications).not.toHaveProperty("model");
    expect(withoutSpecifications).not.toHaveProperty("isVariantOf");
    expect(withoutSpecifications.offers.availability).toBe("https://schema.org/SoldOut");
  });

  it("repite el grupo con las variantes públicas y vínculos recíprocos sin URL canónica del grupo", () => {
    const json = buildProductGroupJsonLd(group, site);
    expect(json).toMatchObject({
      "@type": "ProductGroup",
      "@id": `${site}/#grupo-g1`,
      productGroupID: "g1",
      variesBy: ["https://schema.org/color", "Capacidad"],
      additionalProperty: [{ "@type": "PropertyValue", name: "Capacidad", value: ["500 hojas"] }],
    });
    expect(json).not.toHaveProperty("url");
    expect(json.hasVariant.map((item) => item.url)).toEqual([
      `${site}/producto/impresora`,
      `${site}/producto/impresora-blanca`,
    ]);
    expect(json.hasVariant.every((item) => item.isVariantOf?.["@id"] === json["@id"])).toBe(true);
    expect(json.hasVariant[1]?.offers.availability).toBe("https://schema.org/SoldOut");
    const { container } = render(<ProductGroupJsonLd group={group} siteUrl={site} />);
    expect(JSON.parse(container.querySelector("script")!.textContent!)).toEqual(json);
  });

  it("el producto principal referencia el grupo presente en su ficha", () => {
    const { container } = render(
      <ProductJsonLd
        product={{
          ...product,
          variantGroup: group,
          variantSelector: [],
          related: [],
          highlights: [],
          videos: [],
          conditionNotes: "",
          maxOrderQuantity: 99,
        }}
        url={`${site}/producto/impresora`}
        siteUrl={site}
      />,
    );
    expect(JSON.parse(container.querySelector("script")!.textContent!)).toMatchObject({
      isVariantOf: { "@id": `${site}/#grupo-g1` },
      color: "Negro",
    });
  });

  it("no fabrica valores en dimensiones desconocidas ni propiedades adicionales vacías", () => {
    expect(buildProductGroupJsonLd({ ...group, dimensions: ["Color"] }, site)).not.toHaveProperty(
      "additionalProperty",
    );
    expect(
      buildProductGroupJsonLd(
        { ...group, products: [{ ...product, variant: null }], dimensions: ["Capacidad"] },
        site,
      ).additionalProperty,
    ).toEqual([{ "@type": "PropertyValue", name: "Capacidad", value: [] }]);
  });

  it("la colección enlaza la lista de los productos mostrados, en el mismo orden y desde uno", () => {
    const json = buildCollectionJsonLd({
      name: "Catálogo",
      url: `${site}/catalogo`,
      siteUrl: site,
      products: group.products,
    });
    expect(json).toMatchObject({
      "@type": "CollectionPage",
      url: `${site}/catalogo`,
      mainEntity: { "@id": `${site}/catalogo#productos` },
    });
    const list = buildItemListJsonLd(group.products, site, `${site}/catalogo#productos`);
    expect(list).toMatchObject({
      "@type": "ItemList",
      "@id": json.mainEntity["@id"],
      numberOfItems: 2,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Impresora", url: `${site}/producto/impresora` },
        {
          "@type": "ListItem",
          position: 2,
          name: "Impresora",
          url: `${site}/producto/impresora-blanca`,
        },
      ],
    });
    const { container } = render(
      <CollectionJsonLd
        name="Catálogo"
        url={`${site}/catalogo`}
        siteUrl={site}
        products={group.products}
      />,
    );
    expect(
      [...container.querySelectorAll("script")].map((script) => JSON.parse(script.textContent!)),
    ).toEqual([json]);
    const itemList = render(
      <ItemListJsonLd products={group.products} siteUrl={site} id={`${site}/catalogo#productos`} />,
    );
    expect(JSON.parse(itemList.container.querySelector("script")!.textContent!)).toEqual(list);
    expect(buildItemListJsonLd([], site, "empty")).toMatchObject({
      "@type": "ItemList",
      numberOfItems: 0,
      itemListElement: [],
    });
  });
});
