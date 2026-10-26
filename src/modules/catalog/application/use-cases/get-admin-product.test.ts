import { describe, expect, it } from "vitest";

import { fixedClock } from "@/shared/testing/fixed-clock";

import {
  categories,
  hiddenProduct,
  mfLikeNew,
  products,
  TODAY_INSTANT,
} from "../../testing/catalog-fixture";
import { categoriesFake, productsFake } from "../../testing/in-memory-ports";
import { aProduct, productId, reference, slug } from "../../testing/product-builder";

import { makeGetAdminCatalogContext, makeGetAdminProduct } from "./get-admin-product";

const deps = {
  products: productsFake(products),
  categories: categoriesFake(categories),
  clock: fixedClock(TODAY_INSTANT),
};
const getAdminProduct = makeGetAdminProduct(deps);

describe("getAdminProduct (A1)", () => {
  it("entrega todos los campos editables, con fechas como texto", async () => {
    expect(await getAdminProduct(mfLikeNew.id)).toMatchObject({
      id: "mf-like-new",
      reference: "MF-4501-CN",
      condition: "like_new",
      conditionNotes: "Contador: 38.200 páginas.",
      description: mfLikeNew.description,
      highlights: mfLikeNew.highlights,
      specifications: mfLikeNew.specifications,
      images: mfLikeNew.images,
      modelKey: "mf4501",
      createdOn: "2026-10-15",
      category: { id: "multifuncionales", name: "Multifuncionales" },
    });
  });

  it("entrega los videos en orden, cada uno con su enlace para volver a pegarlo", async () => {
    const file = "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/a.mp4";
    const withVideos = aProduct({
      id: productId("con-videos"),
      slug: slug("con-videos"),
      reference: reference("VID-1"),
      videos: [
        { kind: "vimeo", source: "76979871", title: "Uno" },
        { kind: "youtube", source: "dQw4w9WgXcQ", title: "Dos" },
        { kind: "file", source: file, title: "Tres" },
      ],
    });
    const get = makeGetAdminProduct({ ...deps, products: productsFake([withVideos]) });
    expect((await get(withVideos.id))?.videos).toEqual([
      { kind: "vimeo", source: "76979871", title: "Uno", url: "https://vimeo.com/76979871" },
      {
        kind: "youtube",
        source: "dQw4w9WgXcQ",
        title: "Dos",
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      },
      { kind: "file", source: file, title: "Tres", url: file },
    ]);
    expect((await getAdminProduct(mfLikeNew.id))?.videos).toEqual([]);
  });

  it("también abre los productos ocultos", async () => {
    expect((await getAdminProduct(hiddenProduct.id))?.status).toBe("hidden");
  });

  it.each(["no-existe", "  "])("devuelve null para %j", async (id) => {
    expect(await getAdminProduct(id)).toBeNull();
  });
});

describe("getAdminCatalogContext", () => {
  it("entrega las categorías en orden y el día de hoy en Colombia", async () => {
    expect(await makeGetAdminCatalogContext(deps)()).toEqual({
      categories: [
        { id: "multifuncionales", slug: "multifuncionales", name: "Multifuncionales" },
        {
          id: "toneres-y-suministros",
          slug: "toneres-y-suministros",
          name: "Tóneres y suministros",
        },
      ],
      today: "2026-10-16",
    });
  });
});
