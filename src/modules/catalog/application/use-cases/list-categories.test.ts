import { describe, expect, it } from "vitest";

import { calendarDate } from "@/shared/kernel";

import type { Category, Product, ProductStatus } from "../../domain";
import { categories, products } from "../../testing/catalog-fixture";
import { categoriesFake, productsFake } from "../../testing/in-memory-ports";
import {
  aCategory,
  aProduct,
  categoryId,
  productId,
  reference,
  slug,
} from "../../testing/product-builder";

import { makeListCategories } from "./list-categories";

const listFor = (categoryList: readonly Category[], productList: readonly Product[]) =>
  makeListCategories({
    products: productsFake(productList),
    categories: categoriesFake(categoryList),
  });

describe("listCategories", () => {
  it("lista las categorías en orden con sus productos visibles (sin ocultos)", async () => {
    expect(await listFor(categories, products)()).toEqual([
      {
        slug: "multifuncionales",
        name: "Multifuncionales",
        imageSrc: "/images/productos/multifuncional-kyocera-ecosys-ma4000x/01.webp",
        productCount: 4,
      },
      {
        slug: "toneres-y-suministros",
        name: "Tóneres y suministros",
        imageSrc: "/images/productos/multifuncional-kyocera-ecosys-ma4000x/01.webp",
        productCount: 1,
      },
    ]);
  });

  describe("foto del círculo de la categoría (inicio)", () => {
    const withPhoto = (
      id: string,
      src: string,
      createdOn: string,
      status: ProductStatus = "available",
    ) =>
      aProduct({
        id: productId(id),
        slug: slug(id),
        reference: reference(id.toUpperCase()),
        categoryId: categoryId("sin-foto"),
        images: [{ src, alt: id }],
        createdOn: calendarDate(createdOn),
        status,
      });
    const noPhoto = aCategory({
      id: categoryId("sin-foto"),
      slug: slug("sin-foto"),
      name: "Sin foto",
      imageSrc: null,
    });
    const imageOf = async (categoryList: readonly Category[], productList: readonly Product[]) =>
      (await listFor(categoryList, productList)())[0]?.imageSrc;

    it("la foto propia de la categoría manda sobre la de sus productos", async () => {
      const own = aCategory({ ...noPhoto, imageSrc: "/categorias/propia.webp" });
      expect(await imageOf([own], [withPhoto("aa", "/fotos/a.webp", "2026-10-10")])).toBe(
        "/categorias/propia.webp",
      );
    });

    it("sin foto propia usa la foto principal del producto visible más reciente", async () => {
      const list = [
        withPhoto("viejo", "/fotos/viejo.webp", "2026-10-01"),
        withPhoto("nuevo", "/fotos/nuevo.webp", "2026-10-12"),
        withPhoto("medio", "/fotos/medio.webp", "2026-10-05"),
      ];
      expect(await imageOf([noPhoto], list)).toBe("/fotos/nuevo.webp");
      expect(await imageOf([noPhoto], [...list].reverse())).toBe("/fotos/nuevo.webp");
    });

    it("usa solo la foto principal, la primera, del producto", async () => {
      const product = aProduct({
        categoryId: categoryId("sin-foto"),
        images: [
          { src: "/fotos/principal.webp", alt: "a" },
          { src: "/fotos/segunda.webp", alt: "b" },
        ],
      });
      expect(await imageOf([noPhoto], [product])).toBe("/fotos/principal.webp");
    });

    it("a igual fecha gana la referencia menor, sin depender del orden del repositorio", async () => {
      const list = [
        withPhoto("bbb", "/fotos/bbb.webp", "2026-10-12"),
        withPhoto("aaa", "/fotos/aaa.webp", "2026-10-12"),
      ];
      expect(await imageOf([noPhoto], list)).toBe("/fotos/aaa.webp");
      expect(await imageOf([noPhoto], [...list].reverse())).toBe("/fotos/aaa.webp");
    });

    it("un producto agotado cuenta, uno oculto no", async () => {
      const soldOut = withPhoto("agotado", "/fotos/agotado.webp", "2026-10-12", "sold_out");
      const hidden = withPhoto("oculto", "/fotos/oculto.webp", "2026-10-15", "hidden");
      const older = withPhoto("viejo", "/fotos/viejo.webp", "2026-10-01");
      expect(await imageOf([noPhoto], [older, soldOut])).toBe("/fotos/agotado.webp");
      expect(await imageOf([noPhoto], [older, soldOut, hidden])).toBe("/fotos/agotado.webp");
    });

    it("no usa la foto de un producto de otra categoría", async () => {
      const other = aProduct({ categoryId: categoryId("otra"), images: [{ src: "/x", alt: "x" }] });
      expect(await imageOf([noPhoto], [other])).toBeNull();
    });

    it("sin foto propia ni productos visibles queda en null para que se muestre un ícono", async () => {
      expect(await imageOf([noPhoto], [])).toBeNull();
      const onlyHidden = aProduct({ categoryId: categoryId("sin-foto"), status: "hidden" });
      expect(await imageOf([noPhoto], [onlyHidden])).toBeNull();
    });
  });
});

it("cuenta un grupo una sola vez en su categoría aunque tenga varias variantes", async () => {
  const first = aProduct({
    id: productId("first"),
    variant: { groupId: "group", options: { Tamaño: "Carta" }, position: 0 },
  });
  const second = aProduct({
    id: productId("second"),
    variant: { groupId: "group", options: { Tamaño: "Oficio" }, position: 1 },
  });
  const list = makeListCategories({
    products: productsFake([first, second]),
    categories: categoriesFake([aCategory()]),
  });
  expect((await list())[0]?.productCount).toBe(1);
});
