import { describe, expect, it } from "vitest";

import { describeCategoryRepositoryContract } from "../testing/category-repository.contract";
import { photosFake, writableCatalogFake } from "../testing/in-memory-ports";
import { describePhotoStoreContract } from "../testing/photo-store.contract";
import { aCategory, aProduct, productId, slug } from "../testing/product-builder";
import { describeProductEditorContract } from "../testing/product-editor.contract";
import { describeProductRepositoryContract } from "../testing/product-repository.contract";

import { createInMemoryCatalogStore } from "./in-memory-catalog-store";

const photoSrc = (id: string) => `/fotos/${id}`;
const store = (products: Parameters<typeof createInMemoryCatalogStore>[0]) =>
  createInMemoryCatalogStore(products, [aCategory()], { photoSrc });

describeProductRepositoryContract("almacén en memoria", (products) => store(products).products);
describeCategoryRepositoryContract(
  "almacén en memoria",
  (categories) => createInMemoryCatalogStore([], categories, { photoSrc }).categories,
);
describeProductEditorContract("almacén en memoria", store);
describeProductEditorContract("doble de prueba", writableCatalogFake);
describePhotoStoreContract("almacén en memoria", (src) => {
  const { photos } = createInMemoryCatalogStore([], [], { photoSrc: src });
  return { store: photos, reader: photos };
});
describePhotoStoreContract("doble de prueba", (src) => {
  const photos = photosFake(src);
  return { store: photos, reader: photos };
});

describe("almacén del catálogo en memoria (desarrollo y e2e, ADR-0020)", () => {
  it("lo que guarda el panel lo ve la tienda, que comparte el mismo almacén", async () => {
    const product = aProduct({ id: productId("p"), slug: slug("p") });
    const catalog = store([product]);
    await catalog.editor.save([{ ...product, status: "hidden" }]);
    expect((await catalog.products.findBySlug(slug("p")))?.status).toBe("hidden");
  });

  it("las fotos se sirven con la ruta que arma la raíz de composición", async () => {
    const { photos } = store([]);
    const saved = await photos.save({
      content: new Uint8Array([0xff, 0xd8, 0xff]),
      contentType: "image/jpeg",
    });
    expect(saved.ok && saved.value.src).toMatch(/^\/fotos\/[0-9a-f-]{36}$/);
  });
});
