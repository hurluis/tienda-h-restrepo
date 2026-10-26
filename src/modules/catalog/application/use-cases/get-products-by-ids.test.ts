import { describe, expect, it } from "vitest";

import { fixedClock } from "@/shared/testing/fixed-clock";

import { categories, products, TODAY_INSTANT } from "../../testing/catalog-fixture";
import { categoriesFake, productsFake } from "../../testing/in-memory-ports";

import { makeGetProductsByIds } from "./get-products-by-ids";

const getProductsByIds = makeGetProductsByIds({
  products: productsFake(products),
  categories: categoriesFake(categories),
  clock: fixedClock(TODAY_INSTANT),
});

describe("getProductsByIds", () => {
  it("devuelve los productos en el orden pedido, con precio vigente y cantidad máxima", async () => {
    const found = await getProductsByIds(["toner", "mf-new"]);
    expect(found.map((product) => product.id)).toEqual(["toner", "mf-new"]);
    expect(found[0]).toMatchObject({
      reference: "TN-401",
      category: { slug: "toneres-y-suministros", name: "Tóneres y suministros" },
      maxOrderQuantity: 99,
      price: { amount: 245_700, onSale: true },
    });
  });

  it("omite ids inválidos, inexistentes y productos ocultos", async () => {
    const hidden = products.find((product) => product.status === "hidden");
    expect(hidden).toBeDefined();
    expect(await getProductsByIds(["NO VÁLIDO", "no-existe", String(hidden?.id)])).toEqual([]);
    expect(await getProductsByIds([])).toEqual([]);
  });
});
