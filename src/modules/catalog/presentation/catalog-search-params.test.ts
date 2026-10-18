import { describe, expect, it } from "vitest";

import { EMPTY_CATALOG_QUERY } from "../application";

import { catalogHref } from "./catalog-href";
import { parseCatalogLocation, parseCatalogSearchParams } from "./catalog-search-params";

describe("parámetros de búsqueda del catálogo", () => {
  it("sin parámetros es el catálogo completo", () => {
    expect(parseCatalogSearchParams({})).toEqual(EMPTY_CATALOG_QUERY);
    expect(catalogHref({})).toBe("/catalogo");
  });

  it("lee filtros combinados, en lista o repetidos", () => {
    expect(
      parseCatalogSearchParams({
        categoria: ["impresoras", "produccion"],
        condicion: "like_new,used",
        oferta: "1",
        financiamiento: "1",
        q: "  láser ",
        orden: "price_asc",
      }),
    ).toEqual({
      categories: ["impresoras", "produccion"],
      conditions: ["like_new", "used"],
      onSale: true,
      financing: true,
      text: "láser",
      sort: "price_asc",
    });
  });

  it("descarta valores desconocidos sin fallar", () => {
    expect(
      parseCatalogSearchParams({
        categoria: "<script>",
        condicion: "roto",
        oferta: "si",
        orden: "random",
      }),
    ).toEqual(EMPTY_CATALOG_QUERY);
  });

  it("la búsqueda conserva las comas del texto y, si se repite, toma la primera", () => {
    expect(parseCatalogSearchParams({ q: "hp, 85a" }).text).toBe("hp, 85a");
    expect(parseCatalogSearchParams({ q: ["toner", "papel"] }).text).toBe("toner");
    expect(parseCatalogSearchParams({ q: [] }).text).toBe("");
  });

  it("limita el largo de la búsqueda", () => {
    expect(parseCatalogSearchParams({ q: "a".repeat(200) }).text).toHaveLength(80);
  });

  it("una sola categoría tiene ruta propia; varias van en la consulta (N2)", () => {
    expect(catalogHref({ categories: ["impresoras"] })).toBe("/catalogo/impresoras");
    expect(catalogHref({ categories: ["impresoras"], onSale: true })).toBe(
      "/catalogo/impresoras?oferta=1",
    );
    expect(catalogHref({ categories: ["impresoras", "produccion"] })).toBe(
      "/catalogo?categoria=impresoras%2Cproduccion",
    );
  });

  it("en la ruta de categoría, la categoría de la ruta manda sobre la consulta", () => {
    expect(parseCatalogLocation({ categoria: "otra", oferta: "1" }, "impresoras")).toEqual({
      ...EMPTY_CATALOG_QUERY,
      categories: ["impresoras"],
      onSale: true,
    });
  });

  it.each([
    {
      categories: ["impresoras"],
      conditions: ["used" as const],
      onSale: true,
      text: "tóner, negro",
    },
    {
      categories: ["impresoras", "produccion"],
      financing: true,
      sort: "newest" as const,
    },
  ])("ida y vuelta: el enlace produce la misma consulta (%o)", (partial) => {
    const query = { ...EMPTY_CATALOG_QUERY, ...partial };
    const url = new URL(catalogHref(query), "https://x.test");
    const categoryFromPath = url.pathname.split("/")[2];
    expect(parseCatalogLocation(Object.fromEntries(url.searchParams), categoryFromPath)).toEqual(
      query,
    );
  });
});
