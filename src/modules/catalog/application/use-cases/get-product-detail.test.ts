import { describe, expect, it } from "vitest";

import { fixedClock } from "@/shared/testing/fixed-clock";

import type { ProductVideo } from "../../domain";
import { categories, mfLikeNew, products, TODAY_INSTANT } from "../../testing/catalog-fixture";
import { categoriesFake, productsFake } from "../../testing/in-memory-ports";
import { aProduct, productId, slug } from "../../testing/product-builder";

import { makeGetProductDetail } from "./get-product-detail";

const getProductDetail = makeGetProductDetail({
  products: productsFake(products),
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
      products: productsFake([aProduct({ slug: slug("con-videos"), videos }), ...products]),
      categories: categoriesFake(categories),
      clock: fixedClock(TODAY_INSTANT),
    });
    expect((await withVideos("con-videos"))?.videos).toEqual(videos);
    expect((await withVideos("mf-4501"))?.videos).toEqual([]);
  });

  it("ofrece el mismo modelo solo en las condiciones disponibles, en orden y con su precio", async () => {
    const detail = await getProductDetail("mf-4501-cn");
    expect(
      detail?.alternatives.map(({ slug: s, condition, status, price, isCurrent }) => ({
        slug: s,
        condition,
        status,
        amount: price.amount,
        isCurrent,
      })),
    ).toEqual([
      {
        slug: "mf-4501",
        condition: "new",
        status: "available",
        amount: 15_900_000,
        isCurrent: false,
      },
      {
        slug: "mf-4501-cn",
        condition: "like_new",
        status: "available",
        amount: 10_400_000,
        isCurrent: true,
      },
    ]);
  });

  it("no ofrece como opción la condición agotada, pero la conserva en su propia ficha", async () => {
    const detail = await getProductDetail("mf-4501-sm");
    expect(detail?.alternatives.map(({ slug: s }) => s)).toEqual([
      "mf-4501",
      "mf-4501-cn",
      "mf-4501-sm",
    ]);
  });

  it("limita los relacionados a 8", async () => {
    const many = Array.from({ length: 12 }, (_, index) =>
      aProduct({ id: productId(`r${index}`), slug: slug(`r${index}`) }),
    );
    const detail = await makeGetProductDetail({
      products: productsFake(many),
      categories: categoriesFake(categories),
      clock: fixedClock(TODAY_INSTANT),
    })("r0");
    expect(detail?.related).toHaveLength(8);
  });

  it("no ofrece alternativas cuando el modelo no se repite", async () => {
    expect((await getProductDetail("toner-tn-401"))?.alternatives).toEqual([]);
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
