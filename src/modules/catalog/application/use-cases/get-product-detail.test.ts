import { describe, expect, it } from "vitest";

import { fixedClock } from "@/shared/testing/fixed-clock";

import type { ProductVideo } from "../../domain";
import { categories, mfLikeNew, products, TODAY_INSTANT } from "../../testing/catalog-fixture";
import { categoriesFake, productsFake } from "../../testing/in-memory-ports";
import { aProduct, productId, slug } from "../../testing/product-builder";

import { makeGetProductDetail } from "./get-product-detail";

const variantGroups = {
  findAll: async () => [
    { id: "mf4501", name: "MF 4501", dimensions: ["Condición"], createdOn: products[0]!.createdOn },
  ],
};
const groupedProducts = products.map((product, position) => ({
  ...product,
  variant:
    (product.id.startsWith("mf-") && product.id !== "mf-featured") || product.id === "hidden"
      ? { groupId: "mf4501", options: { Condición: product.condition }, position }
      : null,
}));
const getProductDetail = makeGetProductDetail({
  products: productsFake(groupedProducts),
  variantGroups,
  categories: categoriesFake(categories),
  clock: fixedClock(TODAY_INSTANT),
});

describe("getProductDetail", () => {
  it("entrega la ficha completa con especificaciones, fotos y estado del equipo (C2, C3, C14)", async () => {
    const detail = await getProductDetail("mf-4501-cn");
    expect(detail).toMatchObject({
      reference: "MF-4501-CN",
      condition: "like_new",
      isUniquePiece: true,
      maxOrderQuantity: 1,
      conditionNotes: mfLikeNew.conditionNotes,
      category: { slug: "multifuncionales", name: "Multifuncionales" },
      specifications: mfLikeNew.specifications,
      images: mfLikeNew.images,
    });
  });

  it("entrega los videos del producto en orden, para mostrarlos después de las fotos (C3)", async () => {
    const videos: ProductVideo[] = [
      { kind: "youtube", source: "dQw4w9WgXcQ", title: "Funcionando" },
      {
        kind: "file",
        source: "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/a.mp4",
        title: "Detalle",
      },
    ];
    const withVideos = makeGetProductDetail({
      variantGroups,
      products: productsFake([aProduct({ slug: slug("con-videos"), videos }), ...products]),
      categories: categoriesFake(categories),
      clock: fixedClock(TODAY_INSTANT),
    });
    expect((await withVideos("con-videos"))?.videos).toEqual(videos);
    expect((await withVideos("mf-4501"))?.videos).toEqual([]);
  });

  it("entrega el selector calculado con los miembros disponibles del grupo", async () => {
    expect((await getProductDetail("mf-4501-cn"))?.variantSelector).toEqual([
      {
        dimension: "Condición",
        currentValue: "like_new",
        values: [
          { value: "new", slug: "mf-4501", status: "available", isCurrent: false },
          { value: "like_new", slug: "mf-4501-cn", status: "available", isCurrent: true },
        ],
      },
    ]);
    expect((await getProductDetail("mf-4501-sm"))?.variantSelector[0]?.values.at(-1)?.value).toBe(
      "used",
    );
  });

  it("limita los relacionados a 8", async () => {
    const many = Array.from({ length: 12 }, (_, index) =>
      aProduct({ id: productId(`r${index}`), slug: slug(`r${index}`) }),
    );
    const detail = await makeGetProductDetail({
      variantGroups,
      products: productsFake(many),
      categories: categoriesFake(categories),
      clock: fixedClock(TODAY_INSTANT),
    })("r0");
    expect(detail?.related).toHaveLength(8);
  });

  it("no ofrece selector para un producto sin grupo", async () => {
    expect((await getProductDetail("toner-tn-401"))?.variantSelector).toEqual([]);
    expect((await getProductDetail("toner-tn-401"))?.variantGroup).toBeNull();
  });

  it("expone para SEO todas las variantes públicas, incluida la agotada, sin datos ocultos", async () => {
    const group = (await getProductDetail("mf-4501-cn"))?.variantGroup;
    expect(group).toMatchObject({ id: "mf4501", name: "MF 4501", dimensions: ["Condición"] });
    expect(group?.products.map((product) => product.slug)).toEqual([
      "mf-4501",
      "mf-4501-cn",
      "mf-4501-sm",
    ]);
    expect(group?.products.at(-1)?.status).toBe("sold_out");
    expect(group?.products.some((product) => product.id === "hidden")).toBe(false);
  });

  it("un grupo ausente no genera asociaciones inventadas", async () => {
    const getDetail = makeGetProductDetail({
      products: productsFake(groupedProducts),
      variantGroups: { findAll: async () => [] },
      categories: categoriesFake(categories),
      clock: fixedClock(TODAY_INSTANT),
    });
    expect((await getDetail("mf-4501"))?.variantGroup).toBeNull();
  });

  it("relaciona productos disponibles de la misma categoría", async () => {
    const detail = await getProductDetail("mf-4501");
    expect(detail?.related.map((item) => item.reference)).toEqual(["MC-3001F", "MF-4501-CN"]);
  });

  it("muestra los agotados con su estado", async () => {
    expect((await getProductDetail("mf-4501-sm"))?.status).toBe("sold_out");
  });

  it.each(["oculto", "no-existe", "Slug Inválido"])("devuelve null para %j", async (value) => {
    expect(await getProductDetail(value)).toBeNull();
  });
});
