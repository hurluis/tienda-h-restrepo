import { describe, expect, it } from "vitest";

import { categoryMetadata } from "./category-metadata";

const category = {
  name: "Impresoras y producción",
  slug: "impresoras-y-produccion",
  imageSrc: null,
  productCount: 3,
};

describe("categoryMetadata", () => {
  it("indexa solo la categoría limpia y deja que Next resuelva la imagen por convención", () => {
    const metadata = categoryMetadata(category, {}, "https://tienda.test");
    expect(metadata.title).toEqual({
      absolute: "Impresoras y producción en Medellín | Jorge H. Restrepo",
    });
    expect(metadata.description!.length).toBeGreaterThanOrEqual(120);
    expect(metadata.description!.length).toBeLessThanOrEqual(160);
    expect(metadata.robots).toEqual({ index: true, follow: true });
    expect(metadata.openGraph).not.toHaveProperty("images");
    expect(metadata.twitter).not.toHaveProperty("images");
  });

  it("vacías, búsquedas, orden y filtros conservan canónica limpia y noindex, follow", () => {
    for (const params of [
      { q: "Ricoh" },
      { orden: "precio" },
      { condicion: "new" },
      { pagina: "2" },
    ]) {
      const metadata = categoryMetadata(category, params, "https://tienda.test");
      expect(metadata.alternates?.canonical).toBe(
        "https://tienda.test/catalogo/impresoras-y-produccion",
      );
      expect(metadata.robots).toEqual({ index: false, follow: true });
    }
    expect(
      categoryMetadata({ ...category, productCount: 0 }, {}, "https://tienda.test").robots,
    ).toEqual({ index: false, follow: true });
  });
});
