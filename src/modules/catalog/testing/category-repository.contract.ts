import { describe, expect, it } from "vitest";

import type { CategoryRepository } from "../application/ports";
import type { Category } from "../domain";

import { aCategory, categoryId, slug } from "./product-builder";

/** Contrato de `CategoryRepository` para adaptadores y dobles de prueba. */
export function describeCategoryRepositoryContract(
  name: string,
  createRepository: (
    categories: readonly Category[],
  ) => CategoryRepository | Promise<CategoryRepository>,
) {
  describe(`Contrato CategoryRepository: ${name}`, () => {
    it("findAll devuelve las categorías ordenadas por posición", async () => {
      const repository = await createRepository([
        aCategory({ id: categoryId("b"), slug: slug("b"), position: 2 }),
        aCategory({ id: categoryId("a"), slug: slug("a"), position: 1 }),
      ]);
      expect((await repository.findAll()).map((category) => category.id)).toEqual(["a", "b"]);
    });
  });
}
