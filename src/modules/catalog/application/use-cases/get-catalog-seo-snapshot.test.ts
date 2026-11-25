import { describe, expect, it } from "vitest";

import { calendarDate } from "@/shared/kernel";
import { fixedClock } from "@/shared/testing/fixed-clock";

import { categoriesFake, productsFake } from "../../testing/in-memory-ports";
import { aCategory, aProduct, productId, slug } from "../../testing/product-builder";

import { makeGetCatalogSeoSnapshot } from "./get-catalog-seo-snapshot";

describe("getCatalogSeoSnapshot", () => {
  it("publica todas las variantes visibles, también las agotadas, con fecha y precio del reloj", async () => {
    const first = aProduct({
      createdOn: calendarDate("2026-09-14"),
      updatedOn: calendarDate("2026-11-14"),
      variant: { groupId: "group", options: { Color: "Negro" }, position: 0 },
    });
    const soldOut = aProduct({
      id: productId("sold"),
      slug: slug("agotado"),
      status: "sold_out",
      variant: { groupId: "group", options: { Color: "Blanco" }, position: 1 },
    });
    const snapshot = await makeGetCatalogSeoSnapshot({
      products: productsFake([first, soldOut, aProduct({ status: "hidden" })]),
      categories: categoriesFake([aCategory()]),
      clock: fixedClock("2026-11-15T03:00:00Z"),
    })();
    expect(snapshot.asOf).toBe("2026-11-14");
    expect(snapshot.products).toHaveLength(2);
    expect(snapshot.products[0]).toMatchObject({
      slug: first.slug,
      createdOn: "2026-09-14",
      updatedOn: "2026-11-14",
      description: first.description,
      specifications: first.specifications,
      images: first.images,
      price: { amount: first.price },
      variant: first.variant,
    });
    expect(snapshot.products[1]).toMatchObject({ status: "sold_out", slug: "agotado" });
    expect(snapshot.categories[0]).toMatchObject({ name: "Multifuncionales", productCount: 2 });
  });

  it("conserva categorías vacías y excluye datos privados de los productos ocultos", async () => {
    const snapshot = await makeGetCatalogSeoSnapshot({
      products: productsFake([aProduct({ status: "hidden", name: "Dato privado" })]),
      categories: categoriesFake([aCategory()]),
      clock: fixedClock("2026-11-15T05:00:00Z"),
    })();
    expect(snapshot.asOf).toBe("2026-11-15");
    expect(snapshot.products).toEqual([]);
    expect(snapshot.categories[0]?.productCount).toBe(0);
    expect(JSON.stringify(snapshot)).not.toContain("Dato privado");
  });
});
