import { describe, expect, it } from "vitest";

import { describeCategoryRepositoryContract } from "../testing/category-repository.contract";
import { photosFake, writableCatalogFake } from "../testing/in-memory-ports";
import { describePhotoStoreContract } from "../testing/photo-store.contract";
import { aCategory, aProduct, productId, slug } from "../testing/product-builder";
import { describeProductEditorContract } from "../testing/product-editor.contract";
import { describeProductRepositoryContract } from "../testing/product-repository.contract";

import {
  aVariantGroup,
  aVariantMember,
  describeVariantGroupEditorContract,
} from "../testing/variant-group-editor.contract";

import { createInMemoryCatalogStore } from "./in-memory-catalog-store";

const photoSrc = (id: string) => `/fotos/${id}`;
const store = (products: Parameters<typeof createInMemoryCatalogStore>[0]) =>
  createInMemoryCatalogStore(products, [aCategory()], { photoSrc });

describeVariantGroupEditorContract("almacén en memoria", () => store([]));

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

describe("integridad de variantes en memoria", () => {
  it("la edición habitual conserva el grupo y rechaza combinaciones repetidas sin cambios parciales", async () => {
    const catalog = store([]);
    const first = aVariantMember("carta", "Carta", 0);
    const second = aVariantMember("oficio", "Oficio", 1);
    await catalog.variantEditor.save(aVariantGroup(), [first, second]);
    const edited = { ...first, name: "Resma Carta corregida" };
    await catalog.editor.save([edited]);
    expect(await catalog.products.findBySlug(first.slug)).toEqual(edited);
    await expect(
      catalog.editor.save([
        { ...edited, name: "No guardar" },
        {
          ...second,
          variant: { ...second.variant!, options: { Tamaño: "Carta" } },
        },
      ]),
    ).rejects.toThrow("variant.duplicate_options");
    expect(await catalog.products.findBySlug(first.slug)).toEqual(edited);
  });

  it("rechaza guardar un producto en un grupo inexistente", async () => {
    const catalog = store([]);
    await expect(catalog.editor.save([aVariantMember("carta", "Carta", 0)])).rejects.toThrow(
      "El grupo de variantes no existe",
    );
    expect(await catalog.products.findAll()).toEqual([]);
  });

  it("un producto no puede pertenecer a dos grupos; el segundo grupo no se crea", async () => {
    const catalog = store([]);
    const member = aVariantMember("carta", "Carta", 0);
    await catalog.variantEditor.save(aVariantGroup(), [member]);
    const other = { ...aVariantGroup(), id: "otro" };
    expect(
      await catalog.variantEditor.save(other, [
        { ...member, variant: { ...member.variant!, groupId: other.id } },
      ]),
    ).toEqual({
      ok: false,
      error: { code: "variant.already_grouped" },
    });
    expect(await catalog.variantGroups.findAll()).toEqual([aVariantGroup()]);
  });

  it("rechaza grupos inválidos y borrar un grupo conserva los productos ajenos", async () => {
    const unrelated = aProduct({ id: productId("ajeno"), slug: slug("ajeno") });
    const catalog = store([unrelated]);
    expect(await catalog.variantEditor.save({ ...aVariantGroup(), dimensions: [] }, [])).toEqual({
      ok: false,
      error: { code: "variant.invalid_dimensions" },
    });
    await catalog.variantEditor.remove("inexistente");
    expect(await catalog.products.findAll()).toEqual([unrelated]);
  });

  it("el almacén puede arrancar con grupos y variantes de demostración", async () => {
    const member = aVariantMember("carta", "Carta", 0);
    const catalog = createInMemoryCatalogStore([member], [aCategory()], { photoSrc }, [
      aVariantGroup(),
    ]);
    expect(await catalog.variantGroups.findAll()).toEqual([aVariantGroup()]);
    expect((await catalog.editor.save([member])).ok).toBe(true);
  });
});
