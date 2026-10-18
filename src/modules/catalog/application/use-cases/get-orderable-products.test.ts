import { describe, expect, it, vi } from "vitest";

import { fixedClock } from "@/shared/testing/fixed-clock";

import { products, TODAY_INSTANT } from "../../testing/catalog-fixture";
import { productsFake } from "../../testing/in-memory-ports";

import { makeGetOrderableProducts } from "./get-orderable-products";
import { makeListPublicProductSlugs } from "./list-public-product-slugs";

const getOrderableProducts = (instant = TODAY_INSTANT) =>
  makeGetOrderableProducts({ products: productsFake(products), clock: fixedClock(instant) });

describe("getOrderableProducts", () => {
  it("calcula en el servidor el precio vigente de cada producto (sección 2.5)", async () => {
    expect(await getOrderableProducts()(["toner"])).toEqual([
      {
        id: "toner",
        slug: "toner-tn-401",
        reference: "TN-401",
        name: "Tóner negro alto rendimiento",
        condition: "new",
        status: "available",
        maxOrderQuantity: 99,
        price: {
          amount: 245_700,
          regularAmount: 289_000,
          onSale: true,
          savings: 43_300,
          discountPercent: 15,
          offerEndsOn: "2026-10-31",
        },
        financing: { accepted: false, note: "" },
      },
    ]);
  });

  it("la oferta vale hasta las 23:59:59 del último día en Bogotá y termina a las 00:00 (C18, 2.5)", async () => {
    // El 31 de octubre termina en Bogotá el 1 de noviembre a las 05:00 UTC.
    const before = await getOrderableProducts("2026-11-01T04:59:59Z")(["toner"]);
    const after = await getOrderableProducts("2026-11-01T05:00:00Z")(["toner"]);
    expect(before[0]?.price.amount).toBe(245_700);
    expect(after[0]?.price.amount).toBe(289_000);
  });

  it("marca agotados y piezas únicas, y omite ocultos e inexistentes", async () => {
    const found = await getOrderableProducts()(["mf-used", "mf-like-new", "hidden", "nope", " "]);
    const summary = found
      .map(({ id, status, maxOrderQuantity }) => ({ id, status, maxOrderQuantity }))
      .sort((a, b) => a.id.localeCompare(b.id));
    expect(summary).toEqual([
      { id: "mf-like-new", status: "available", maxOrderQuantity: 1 },
      { id: "mf-used", status: "sold_out", maxOrderQuantity: 1 },
    ]);
  });

  it("no consulta el repositorio si no llega ningún identificador válido", async () => {
    const repository = productsFake(products);
    const findByIds = vi.spyOn(repository, "findByIds");
    const result = await makeGetOrderableProducts({
      products: repository,
      clock: fixedClock(TODAY_INSTANT),
    })([" ", ""]);
    expect(result).toEqual([]);
    expect(findByIds).not.toHaveBeenCalled();
  });
});

describe("listPublicProductSlugs", () => {
  it("lista solo las fichas públicas", async () => {
    const slugs = await makeListPublicProductSlugs({ products: productsFake(products) })();
    expect(slugs).not.toContain("oculto");
    expect(slugs).toHaveLength(5);
  });
});
