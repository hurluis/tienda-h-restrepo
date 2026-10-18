import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { calendarDate } from "@/shared/kernel";

import { buildSeedCatalog } from "./build-seed-catalog";

describe("catálogo de ejemplo", () => {
  const { products, categories } = buildSeedCatalog(calendarDate("2026-10-16"));

  it("cumple todas las reglas del dominio (si no, buildSeedCatalog lanzaría)", () => {
    expect(products).toHaveLength(30);
    expect(categories.map((category) => category.slug)).toEqual([
      "multifuncionales",
      "impresoras",
      "produccion",
      "gran-formato",
      "suministros",
    ]);
  });

  it("usa referencias, slugs e ids únicos", () => {
    for (const key of ["id", "reference", "slug"] as const) {
      expect(new Set(products.map((product) => product[key])).size).toBe(products.length);
    }
  });

  it("cada producto apunta a una categoría existente", () => {
    const ids = new Set(categories.map((category) => category.id));
    expect(products.every((product) => ids.has(product.categoryId))).toBe(true);
  });

  it("todas las imágenes existen en public/", () => {
    const missing = products
      .flatMap((product) => product.images)
      .filter((image) => !existsSync(join(process.cwd(), "public", image.src)));
    expect(missing).toEqual([]);
  });
});
