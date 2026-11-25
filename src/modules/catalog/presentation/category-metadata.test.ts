import { describe, expect, it } from "vitest";

import { CATEGORY_COPY } from "@/shared/config/category-copy";

import { categoryMetadata } from "./category-metadata";

const category = {
  name: "Impresoras y producción",
  slug: "impresoras-y-produccion",
  imageSrc: null,
  productCount: 3,
};

const SITE = "https://tienda.test";

describe("categoryMetadata", () => {
  it("usa el nombre de búsqueda sin cambiar la canónica ni el nombre de la base", () => {
    const metadata = categoryMetadata(category, {}, SITE);
    expect(metadata.title).toEqual({
      absolute: "Impresoras, multifuncionales y fotocopiadoras en Medellín",
    });
    expect(metadata.description).toMatch(/^Impresoras, multifuncionales y fotocopiadoras/);
    // La primera frase sola es muy corta: la descripción sigue por palabras hasta casi 155.
    expect(metadata.description!.length).toBeGreaterThanOrEqual(100);
    expect(metadata.description!.length).toBeLessThanOrEqual(155);
    expect(metadata.alternates?.canonical).toBe(`${SITE}/catalogo/impresoras-y-produccion`);
    expect(category.name).toBe("Impresoras y producción");
    expect(metadata.robots).toEqual({ index: true, follow: true });
    expect(metadata.openGraph).not.toHaveProperty("images");
    expect(metadata.twitter).not.toHaveProperty("images");
  });

  it("conserva la marca cuando cabe y obtiene descripciones únicas del texto editable", () => {
    const entries = Object.entries(CATEGORY_COPY).map(([slug, copy]) => {
      const metadata = categoryMetadata({ ...category, slug, name: slug }, {}, SITE);
      expect(metadata.description!.length).toBeLessThanOrEqual(155);
      expect(metadata.description!.length).toBeGreaterThanOrEqual(50);
      expect(copy).toContain(metadata.description!.replace(/…$/, ""));
      expect((metadata.title as { absolute: string }).absolute.length).toBeLessThanOrEqual(60);
      return metadata;
    });
    expect(new Set(entries.map((entry) => entry.description)).size).toBe(entries.length);
    const guillotinas = categoryMetadata(
      { ...category, slug: "guillotinas", name: "Guillotinas" },
      {},
      SITE,
    );
    expect(guillotinas.title).toEqual({ absolute: "Guillotinas en Medellín | Jorge H. Restrepo" });
    expect(guillotinas.description).toBe(CATEGORY_COPY.guillotinas);
  });

  it("conserva la plantilla en categorías sin texto y limita nombres largos por palabras", () => {
    const metadata = categoryMetadata({ ...category, slug: "nueva", name: "Accesorios" }, {}, SITE);
    expect(metadata.description).toMatch(/^Accesorios en Medellín\. Consulta precios con IVA/);
    const long = categoryMetadata(
      {
        ...category,
        slug: "nueva",
        name: "Accesorios y materiales para impresoras de oficina y equipos de producción",
      },
      {},
      SITE,
    );
    expect((long.title as { absolute: string }).absolute.length).toBeLessThanOrEqual(60);
    expect(long.description!.length).toBeLessThanOrEqual(155);
  });

  it("vacías, búsquedas, orden y filtros conservan canónica limpia y noindex, follow", () => {
    for (const params of [
      { q: "Ricoh" },
      { orden: "precio" },
      { condicion: "new" },
      { pagina: "2" },
    ]) {
      const metadata = categoryMetadata(category, params, SITE);
      expect(metadata.alternates?.canonical).toBe(`${SITE}/catalogo/impresoras-y-produccion`);
      expect(metadata.robots).toEqual({ index: false, follow: true });
    }
    expect(categoryMetadata({ ...category, productCount: 0 }, {}, SITE).robots).toEqual({
      index: false,
      follow: true,
    });
  });
});
