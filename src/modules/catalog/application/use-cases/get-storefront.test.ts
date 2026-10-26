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
    expect(reversed.newArrivals.map((product) => product.reference)).toContain("AA-100");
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

  it("lista los recién llegados disponibles, del más nuevo al más viejo", async () => {
    const { newArrivals } = await storefront();
    expect(newArrivals.map((item) => item.reference)).toEqual([
      "MF-4501-CN",
      "MC-3001F",
      "TN-401",
      "MF-4501",
    ]);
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

  it("limita los recién llegados a 10", async () => {
    const many = Array.from({ length: 12 }, (_, index) =>
      aProduct({ id: productId(`p${index}`), slug: slug(`p${index}`), price: cop(1_000 + index) }),
    );
    expect((await storefront(many)).newArrivals).toHaveLength(10);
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
