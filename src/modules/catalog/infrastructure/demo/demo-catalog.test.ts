import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { addDays, calendarDate } from "@/shared/kernel";

import { isFeaturedOn, type Product, quotePrice } from "../../domain";

import { buildDemoCatalog } from "./demo-catalog";
import { STORE_CATEGORIES } from "./store-categories";

const TODAY = calendarDate("2026-10-16");

describe("catálogo de demostración", () => {
  const { products, categories } = buildDemoCatalog(TODAY);
  const byReference = (value: string): Product => {
    const product = products.find((candidate) => candidate.reference === value);
    if (product === undefined) throw new Error(`Falta el producto ${value}`);
    return product;
  };

  it("cumple todas las reglas del dominio (si no, buildDemoCatalog lanzaría) y es pequeño", () => {
    expect(products.length).toBeGreaterThanOrEqual(7);
    expect(products.length).toBeLessThanOrEqual(9);
  });

  it("tiene las 8 categorías de la tienda, en su orden", () => {
    expect(categories).toEqual(STORE_CATEGORIES);
    expect(categories.map((category) => category.slug)).toEqual([
      "impresoras-y-produccion",
      "guillotinas",
      "toneres-y-suministros",
      "laminadoras",
      "argolladoras-y-perforadoras",
      "equipos-de-oficina",
      "identificacion",
      "papeleria",
    ]);
    expect(categories.map((category) => category.position)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(categories.map((category) => category.id)).toEqual(
      categories.map((category) => category.slug),
    );
    expect(categories.every((category) => category.imageSrc === null)).toBe(true);
  });

  it("solo tienen productos impresoras y producción, guillotinas, laminadoras y papelería", () => {
    expect([...new Set(products.map((product) => product.categoryId))].sort()).toEqual([
      "guillotinas",
      "impresoras-y-produccion",
      "laminadoras",
      "papeleria",
    ]);
  });

  it("usa referencias, slugs e ids únicos", () => {
    for (const key of ["id", "reference", "slug"] as const) {
      expect(new Set(products.map((product) => product[key])).size).toBe(products.length);
    }
  });

  it("incluye las tres condiciones", () => {
    expect(new Set(products.map((product) => product.condition))).toEqual(
      new Set(["new", "like_new", "used"]),
    );
  });

  it("incluye una oferta vigente, un destacado, un oculto, un agotado y uno con videos", () => {
    expect(products.some((product) => quotePrice(product, TODAY).onSale)).toBe(true);
    expect(products.some((product) => isFeaturedOn(product, TODAY))).toBe(true);
    expect(products.some((product) => product.status === "hidden")).toBe(true);
    expect(products.some((product) => product.status === "sold_out")).toBe(true);
    expect(products.some((product) => product.videos.length > 0)).toBe(true);
  });

  it("conserva los productos que usan las pruebas de extremo a extremo", () => {
    const newOne = byReference("MF-4501");
    expect(quotePrice(newOne, TODAY)).toMatchObject({ onSale: true, discountPercent: 8 });
    expect(newOne.promotion?.endsOn).toBe(addDays(TODAY, 20));
    expect(newOne.financing.accepted).toBe(true);
    expect(newOne.financing.note).not.toBe("");
    expect(newOne.variant?.groupId).toBe("demo-mf4501");

    const likeNew = byReference("MF-4501-CN");
    expect(likeNew.condition).toBe("like_new");
    expect(likeNew.conditionNotes).toBe("Reacondicionada en taller. Contador: 38.200 páginas.");
    expect(likeNew.variant?.groupId).toBe("demo-mf4501");

    const used = byReference("MF-4501-SM");
    expect(used.condition).toBe("used");
    expect(used.status).toBe("sold_out");
    expect(used.variant?.groupId).toBe("demo-mf4501");

    const featured = byReference("MC-3001F");
    expect(featured.condition).toBe("new");
    expect(featured.featured).toEqual({ since: addDays(TODAY, -2), until: addDays(TODAY, 20) });
    expect(quotePrice(featured, TODAY)).toMatchObject({ onSale: true, discountPercent: 10 });
  });

  it("deja un producto de papelería nuevo y en oferta para probar el carrito", () => {
    const stationery = products.filter((product) => product.categoryId === "papeleria");
    expect(stationery).toHaveLength(1);
    expect(stationery[0]?.condition).toBe("new");
    expect(stationery[0] && quotePrice(stationery[0], TODAY).onSale).toBe(true);
  });

  it("el producto con videos trae uno de YouTube y uno de Vimeo, con título", () => {
    const withVideos = products.filter((product) => product.videos.length > 0);
    expect(withVideos).toHaveLength(1);
    expect(withVideos[0]?.videos).toEqual([
      { kind: "youtube", source: "M7lc1UVf-VE", title: "Demostración en YouTube" },
      { kind: "vimeo", source: "76979871", title: "Demostración en Vimeo" },
    ]);
  });

  it("las fechas siguen a 'hoy': la oferta vigente hoy sigue vigente al arrancar otro día", () => {
    const later = buildDemoCatalog(calendarDate("2026-12-01"));
    const sale = later.products.find((product) => product.reference === "MF-4501");
    expect(sale && quotePrice(sale, calendarDate("2026-12-01")).onSale).toBe(true);
  });

  it("todas las imágenes existen en public/", () => {
    const missing = products
      .flatMap((product) => product.images)
      .filter((image) => !existsSync(join(process.cwd(), "public", image.src)));
    expect(missing).toEqual([]);
  });
});
