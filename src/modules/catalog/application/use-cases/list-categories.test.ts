import { describe, expect, it } from "vitest";

import { categories, products } from "../../testing/catalog-fixture";
import { categoriesFake, productsFake } from "../../testing/in-memory-ports";

import { makeListCategories } from "./list-categories";

describe("listCategories", () => {
  it("lista las categorías en orden con sus productos visibles (sin ocultos)", async () => {
    const list = makeListCategories({
      products: productsFake(products),
      categories: categoriesFake(categories),
    });
    expect(await list()).toEqual([
      { slug: "multifuncionales", name: "Multifuncionales", imageSrc: null, productCount: 4 },
      { slug: "suministros", name: "Tóner y suministros", imageSrc: null, productCount: 1 },
    ]);
  });
});
