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

const SITE = "https://tienda.test";

describe("productMetadata", () => {
  it("conserva nombre, condición y ciudad sin referencia y usa el precio vigente con IVA y la foto real", () => {
    const metadata = productMetadata(product, SITE);
    expect(metadata.title).toEqual({ absolute: "Ricoh MP 4001 importada de segunda en Medellín" });
    expect(metadata.description).toMatch(/^Ricoh MP 4001: /);
    expect(metadata.description).toContain("$ 1.500.000 con IVA en Medellín");
    expect(metadata.description).toMatch(/Pide por WhatsApp\.$/);
    expect(metadata.description!.length).toBeLessThanOrEqual(155);
    expect(metadata.openGraph).toMatchObject({
      url: "https://tienda.test/producto/ricoh-mp-4001",
      images: [{ url: "https://tienda.test/images/ricoh.webp", alt: product.image.alt }],
    });
  });

  it("publica el nombre completo del tóner Ricoh MP 301 sin repetir su referencia larga", () => {
    const metadata = productMetadata(
      {
        ...product,
        name: "Tóner Ricoh MP 301 CET 200 g negro",
        reference: "TONER-RICOH-MP301-CET-200G",
        condition: "new",
      },
      SITE,
    );
    expect(metadata.title).toEqual({
      absolute: "Tóner Ricoh MP 301 CET 200 g negro en Medellín",
    });
    expect(metadata.description).toMatch(/^Tóner Ricoh MP 301 CET 200 g negro: /);
    expect(metadata.description!.length).toBeLessThanOrEqual(155);
  });

  it("prueba primero el nombre con ciudad y luego solo el nombre de la encuadernadora Rapesco", () => {
    const reference = "ENCUADERNADORA-PEINILLA-RAPESCO";
    expect(
      productMetadata(
        {
          ...product,
          reference,
          name: "Encuadernadora Rapesco de argollas plásticas",
          condition: "like_new",
        },
        SITE,
      ).title,
    ).toEqual({ absolute: "Encuadernadora Rapesco de argollas plásticas en Medellín" });
    const name = "Encuadernadora perforadora manual de argollas plásticas";
    expect(
      productMetadata({ ...product, name, reference, condition: "like_new" }, SITE).title,
    ).toEqual({ absolute: name });
  });

  it("solo abrevia por palabras cuando ni el nombre cabe en 60 caracteres", () => {
    const metadata = productMetadata(
      {
        ...product,
        name: "Encuadernadora perforadora manual Rapesco de argollas plásticas para oficina",
      },
      SITE,
    );
    expect(metadata.title).toEqual({
      absolute: "Encuadernadora perforadora manual Rapesco de… en Medellín",
    });
    expect((metadata.title as { absolute: string }).absolute.length).toBeLessThanOrEqual(60);
    expect(
      productMetadata(
        { ...product, name: "ABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFGHIJKLMNOPQRSTUVWXYZ" },
        SITE,
      ).title,
    ).toEqual({ absolute: "ABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFGHIJKLMNOPQRSTUVWXYZ" });
  });

  it("distingue opalinas desde el comienzo aunque compartan texto y precio", () => {
    const names = [
      "Opalina Carta x50",
      "Opalina Oficio x50",
      "Opalina Doble carta x50",
      "Opalina media carta x50",
    ];
    const metadata = names.map((name) =>
      productMetadata(
        {
          ...product,
          name,
          condition: "new",
          description:
            "Cartulina opalina de 200 g/m² en paquete de 50 hojas, ideal para tarjetas, invitaciones y folletos.",
          price: { ...product.price, amount: 25_000 },
        },
        SITE,
      ),
    );
    expect(new Set(metadata.map((entry) => entry.description)).size).toBe(names.length);
    for (const [index, entry] of metadata.entries()) {
      expect(entry.description).toMatch(new RegExp(`^${names[index]}: `));
      expect(entry.description).toMatch(
        /Nuevo, \$ 25\.000 con IVA en Medellín\. Pide por WhatsApp\.$/,
      );
      expect(entry.description!.length).toBeLessThanOrEqual(155);
    }
  });

  it("prefiere la primera frase completa y evita repetir un nombre que ya encabeza el texto", () => {
    const metadata = productMetadata(
      {
        ...product,
        name: "Opalina Oficio x50",
        condition: "new",
        description:
          "Opalina Oficio x50 de 200 g/m². Hojas para tarjetas, invitaciones, folletos y muchos otros trabajos impresos de papelería.",
      },
      SITE,
    );
    expect(metadata.description).toBe(
      "Opalina Oficio x50 de 200 g/m². Nuevo, $ 1.500.000 con IVA en Medellín. Pide por WhatsApp.",
    );
    expect(metadata.description).not.toContain("…");
  });

  it("no rellena un texto breve y conserva la identidad antes de un cierre que no cabe", () => {
    const name =
      "Encuadernadora perforadora manual Rapesco de argollas plásticas para oficina y colegios";
    const metadata = productMetadata({ ...product, name, description: "" }, SITE);
    expect(metadata.description).toMatch(new RegExp(`^${name}`));
    expect(metadata.description).toContain("con IVA en Medellín.");
    expect(metadata.description).not.toContain("Pide por WhatsApp");
    expect(metadata.description!.length).toBeLessThanOrEqual(155);
  });
});
