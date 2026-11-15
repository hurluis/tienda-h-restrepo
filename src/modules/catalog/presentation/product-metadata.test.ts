import { describe, expect, it } from "vitest";

import { productMetadata } from "./product-metadata";

const product = {
  name: "Ricoh MP 4001",
  reference: "IM-001",
  condition: "used" as const,
  description:
    "Fotocopiadora para documentos en blanco y negro con impresión y escaneo. Consulta las especificaciones de esta unidad en la ficha.",
  slug: "ricoh-mp-4001",
  image: { src: "/images/ricoh.webp", alt: "Ricoh MP 4001, vista frontal" },
  price: {
    amount: 1_500_000,
    regularAmount: 1_500_000,
    onSale: false,
    savings: 0,
    discountPercent: 0,
    offerEndsOn: null,
  },
};

describe("productMetadata", () => {
  it("pone nombre, condición, ciudad y referencia y usa el precio vigente con IVA y la foto real", () => {
    const metadata = productMetadata(product, "https://tienda.test");
    expect(metadata.title).toEqual({
      absolute: "Ricoh MP 4001 importada de segunda en Medellín · IM-001",
    });
    expect(metadata.description).toContain("Fotocopiadora para documentos en blanco y negro");
    expect(metadata.description).toContain("$ 1.500.000 con IVA en Medellín");
    expect(metadata.description!.length).toBeGreaterThanOrEqual(120);
    expect(metadata.description!.length).toBeLessThanOrEqual(160);
    expect(metadata.openGraph).toMatchObject({
      url: "https://tienda.test/producto/ricoh-mp-4001",
      images: [{ url: "https://tienda.test/images/ricoh.webp", alt: product.image.alt }],
    });
  });

  it("completa descripciones breves y conserva las palabras de nombres largos", () => {
    const metadata = productMetadata(
      {
        ...product,
        description: "Tóner negro.",
        name: "Impresora multifuncional láser para oficina y centro de copiado",
      },
      "https://tienda.test",
    );
    expect(metadata.description).toContain(
      "Tóner negro. Consulta la ficha, las especificaciones y la disponibilidad del producto",
    );
    expect(metadata.description!.length).toBeGreaterThanOrEqual(120);
    expect(metadata.description!.length).toBeLessThanOrEqual(160);
    expect(metadata.title).toEqual({
      absolute: "Impresora… importada de segunda en Medellín · IM-001",
    });
  });

  it("no elimina una identidad sin espacios que no se puede abreviar por palabras", () => {
    expect(
      productMetadata(
        { ...product, name: "ABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFGHIJKLMNOPQRSTUVWXYZ" },
        "https://tienda.test",
      ).title,
    ).toEqual({
      absolute:
        "ABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFGHIJKLMNOPQRSTUVWXYZ importada de segunda en Medellín · IM-001",
    });
  });
});
