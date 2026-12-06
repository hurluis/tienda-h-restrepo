import { describe, expect, it } from "vitest";

import { calendarDate, cop } from "@/shared/kernel";
import { fixedClock } from "@/shared/testing/fixed-clock";

import { categories, featuredMfp, products, TODAY_INSTANT } from "../../testing/catalog-fixture";
import { categoriesFake, productsFake } from "../../testing/in-memory-ports";
import {
  aCategory,
  aProduct,
  categoryId,
  productId,
  reference,
  slug,
} from "../../testing/product-builder";

import { makeGetStorefront } from "./get-storefront";

const storefront = (list = products, instant = TODAY_INSTANT) =>
  makeGetStorefront({
    products: productsFake(list),
    categories: categoriesFake(categories),
    clock: fixedClock(instant),
  })();

describe("getStorefront", () => {
  it("no depende del orden en que el repositorio entregue los productos (empates)", async () => {
    const twin = (id: string, ref: string) =>
      aProduct({
        id: productId(id),
        reference: reference(ref),
        slug: slug(id),
        createdOn: calendarDate("2026-10-14"),
        promotion: { price: cop(9_000_000), startsOn: null, endsOn: calendarDate("2026-10-31") },
        price: cop(10_000_000),
      });
    const list = [twin("b", "BB-100"), twin("a", "AA-100"), ...products];
    const reversed = await storefront([...list].reverse());
    expect(await storefront(list)).toEqual(reversed);
    expect(
      reversed.highestPriced
        .filter((product) => product.price.amount === 9_000_000)
        .map((product) => product.reference),
    ).toEqual(["AA-100", "BB-100"]);
  });

  it("muestra el destacado como producto, con descripción y puntos clave (sección 2.4)", async () => {
    const { featured } = await storefront();
    expect(featured?.reference).toBe("MC-3001F");
    expect(featured?.description).toBe(featuredMfp.description);
    expect(featured?.price.onSale).toBe(true);
  });

  it("quita el destacado cuando vence, sin que el administrador haga nada", async () => {
    expect((await storefront(products, "2026-10-31T15:00:00Z")).featured).toBeNull();
  });

  it("muestra un solo destacado: el último que se destacó, aunque el producto sea más viejo", async () => {
    const olderProductFeaturedLater = aProduct({
      id: productId("older"),
      slug: slug("older"),
      featured: { since: calendarDate("2026-10-15"), until: null },
      createdOn: calendarDate("2026-01-01"),
    });
    expect((await storefront([...products, olderProductFeaturedLater])).featured?.id).toBe("older");
  });

  it("lista ofertas vigentes de mayor a menor descuento, solo disponibles", async () => {
    const { deals } = await storefront();
    expect(deals.map((deal) => deal.reference)).toEqual(["TN-401", "MC-3001F"]);
  });

  it("ordena los productos disponibles de mayor a menor precio vigente", async () => {
    const fullPrice = aProduct({
      id: productId("equipo-32"),
      reference: reference("EQ-32"),
      slug: slug("equipo-32"),
      price: cop(32_000_000),
      createdOn: calendarDate("2026-01-01"),
    });
    // Sin destacar, para que la oferta de MC-3001F (31,41 M) quede por debajo de EQ-32 (32 M).
    const notFeatured = { ...featuredMfp, featured: null };
    const { highestPriced } = await storefront([
      ...products.filter((product) => product !== featuredMfp),
      notFeatured,
      fullPrice,
    ]);
    expect(highestPriced.map((item) => item.reference)).toEqual([
      "EQ-32",
      "MC-3001F",
      "MF-4501",
      "MF-4501-CN",
      "TN-401",
    ]);
  });

  it("no repite el destacado de arriba ni muestra dos variantes del mismo producto", async () => {
    const variant = (id: string, groupId: string, position: number, extra = {}) =>
      aProduct({
        id: productId(id),
        reference: reference(id.toUpperCase()),
        slug: slug(id),
        price: cop(40_000_000),
        variant: { groupId, options: { medida: id }, position },
        ...extra,
      });
    const { featured, highestPriced } = await storefront([
      ...products,
      variant("opalina-oficio", "opalinas", 1),
      variant("opalina-carta", "opalinas", 0),
      variant("equipo-a3", "equipos", 0, {
        featured: { since: calendarDate("2026-10-15"), until: null },
      }),
      variant("equipo-a4", "equipos", 1),
    ]);
    expect(featured?.id).toBe("equipo-a3");
    const ids = highestPriced.map((item) => item.id);
    expect(ids).toContain("opalina-carta");
    expect(ids).not.toContain("opalina-oficio");
    expect(ids).not.toContain("equipo-a3");
    expect(ids).not.toContain("equipo-a4");
    // Sin destacado vigente, el producto que lo era vuelve a la rejilla.
    expect(ids).toContain("mf-featured");
  });

  it("cuenta productos visibles por categoría", async () => {
    const { categories: counts } = await storefront();
    expect(counts.map((category) => category.productCount)).toEqual([4, 1]);
  });

  it("el círculo de cada categoría lleva su foto propia o, si no tiene, la de su producto más reciente", async () => {
    const withOwnPhoto = [
      aCategory({ ...categories[0], imageSrc: "/categorias/mf.webp" }),
      aCategory({
        id: categoryId("vacia"),
        slug: slug("vacia"),
        name: "Vacía",
        position: 3,
      }),
      ...categories.slice(1),
    ];
    const newest = aProduct({
      id: productId("n"),
      slug: slug("n"),
      reference: reference("NEW-1"),
      categoryId: categoryId("toneres-y-suministros"),
      images: [{ src: "/fotos/reciente.webp", alt: "Reciente" }],
      createdOn: calendarDate("2026-10-15"),
    });
    const { categories: circles } = await makeGetStorefront({
      products: productsFake([...products, newest]),
      categories: categoriesFake(withOwnPhoto),
      clock: fixedClock(TODAY_INSTANT),
    })();
    expect(circles.map((category) => [category.slug, category.imageSrc])).toEqual([
      ["multifuncionales", "/categorias/mf.webp"],
      ["toneres-y-suministros", "/fotos/reciente.webp"],
      ["vacia", null],
    ]);
  });

  it("selecciona los 20 productos disponibles de mayor precio", async () => {
    const many = Array.from({ length: 22 }, (_, index) =>
      aProduct({ id: productId(`p${index}`), slug: slug(`p${index}`), price: cop(1_000 + index) }),
    );
    const { highestPriced } = await storefront(many);
    expect(highestPriced.map((item) => item.id)).toEqual(
      Array.from({ length: 20 }, (_, index) => `p${21 - index}`),
    );
  });

  it("las ofertas del inicio solo muestran ofertas vigentes de productos disponibles", async () => {
    const soldOutOnSale = aProduct({
      id: productId("sos"),
      slug: slug("sos"),
      status: "sold_out",
      price: cop(100_000),
      promotion: { price: cop(20_000), startsOn: null, endsOn: calendarDate("2026-10-31") },
    });
    const scheduled = aProduct({
      id: productId("sch"),
      slug: slug("sch"),
      price: cop(100_000),
      promotion: {
        price: cop(50_000),
        startsOn: calendarDate("2026-10-20"),
        endsOn: calendarDate("2026-10-31"),
      },
    });
    const { deals } = await storefront([...products, soldOutOnSale, scheduled]);
    expect(deals.map((deal) => deal.reference)).toEqual(["TN-401", "MC-3001F"]);
  });
});
