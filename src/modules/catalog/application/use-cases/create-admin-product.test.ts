import { describe, expect, it } from "vitest";

import { fixedClock } from "@/shared/testing/fixed-clock";

import { categories, products, TODAY_INSTANT } from "../../testing/catalog-fixture";
import {
  categoriesFake,
  rejectingEditor,
  writableCatalogFake,
} from "../../testing/in-memory-ports";
import { aProduct, productId, reference, slug } from "../../testing/product-builder";
import type { NewAdminProductInput } from "../admin-input";

import { makeCreateAdminProduct } from "./create-admin-product";

const minimal: NewAdminProductInput = {
  name: "Tóner negro TN-512",
  price: 320_000,
  categoryId: "toneres-y-suministros",
  images: [{ src: "/fotos/0f8fad5b-d9cb-469f-a165-70867728950e", alt: "" }],
};

function setup(initial = products) {
  const catalog = writableCatalogFake(initial);
  let next = 0;
  const create = makeCreateAdminProduct({
    products: catalog.products,
    categories: categoriesFake(categories),
    clock: fixedClock(TODAY_INSTANT),
    editor: catalog.editor,
    newProductId: () => `nuevo-${++next}`,
  });
  return { catalog, create };
}

describe("createAdminProduct (A2)", () => {
  it("solo con nombre, precio, categoría y foto crea un producto nuevo y disponible", async () => {
    const { catalog, create } = setup();
    expect(await create(minimal)).toEqual({ ok: true, value: { id: "nuevo-1" } });
    expect(catalog.saves).toHaveLength(1);
    expect(await catalog.products.findByIds([productId("nuevo-1")])).toEqual([
      {
        id: "nuevo-1",
        reference: "TON-001",
        slug: "toner-negro-tn-512-ton-001",
        name: "Tóner negro TN-512",
        categoryId: "toneres-y-suministros",
        price: 320_000,
        condition: "new",
        conditionNotes: "",
        status: "available",
        description: "",
        highlights: [],
        specifications: [],
        images: [{ src: "/fotos/0f8fad5b-d9cb-469f-a165-70867728950e", alt: "Tóner negro TN-512" }],
        videos: [],
        variant: null,
        promotion: null,
        featured: null,
        financing: { accepted: false, note: "" },
        createdOn: "2026-10-16",
      },
    ]);
  });

  it("la referencia generada sigue al consecutivo de su categoría", async () => {
    const existing = aProduct({
      id: productId("s4"),
      reference: reference("TON-004"),
      slug: slug("s4"),
    });
    const { catalog, create } = setup([...products, existing]);
    await create(minimal);
    expect((await catalog.products.findByIds([productId("nuevo-1")]))[0]?.reference).toBe(
      "TON-005",
    );
  });

  it("guarda lo opcional que llegue: condición, estado del equipo, referencia y detalles", async () => {
    const { catalog, create } = setup();
    await create({
      ...minimal,
      condition: "like_new",
      conditionNotes: "Contador: 12.000 páginas.",
      reference: " tn-512-cn ",
      description: "Rinde 12.000 páginas.",
      highlights: ["Original"],
      specifications: [{ label: "Rendimiento", value: "12.000 páginas" }],
    });
    expect((await catalog.products.findByIds([productId("nuevo-1")]))[0]).toMatchObject({
      reference: "TN-512-CN",
      slug: "toner-negro-tn-512-cn",
      condition: "like_new",
      conditionNotes: "Contador: 12.000 páginas.",
      description: "Rinde 12.000 páginas.",
      highlights: ["Original"],
      specifications: [{ label: "Rendimiento", value: "12.000 páginas" }],
    });
  });

  it("si el slug ya existe le agrega un sufijo", async () => {
    const { catalog, create } = setup();
    await create({ ...minimal, name: "Tóner negro", reference: "TN-1" });
    await create({ ...minimal, name: "Tóner", reference: "NEGRO-TN-1" });
    await create({ ...minimal, name: "Tóner negro TN", reference: "1A" });
    const created = await catalog.products.findByIds(
      ["nuevo-1", "nuevo-2", "nuevo-3"].map(productId),
    );
    expect(created.map((product) => product.slug)).toEqual([
      "toner-negro-tn-1",
      "toner-negro-tn-1-2",
      "toner-negro-tn-1a",
    ]);
  });

  it.each([
    [
      "Tóner Ricoh MP 301 CET 200 g negro",
      "TONER-RICOH-MP301-CET-200G",
      "toner-ricoh-mp-301-cet-200-g-negro-mp301-200g",
    ],
    ["Opalina", "PAP-006", "opalina-pap-006"],
  ])("no repite las palabras de la referencia al crear %s", async (name, reference, expected) => {
    const { catalog, create } = setup();
    expect((await create({ ...minimal, name, reference })).ok).toBe(true);
    expect((await catalog.products.findByIds([productId("nuevo-1")]))[0]?.slug).toBe(expected);
  });

  it("rechaza una referencia escrita que ya usa otro producto", async () => {
    const { catalog, create } = setup();
    expect(await create({ ...minimal, reference: "tn-401" })).toEqual({
      ok: false,
      error: { code: "admin_product.reference_taken", reference: "TN-401" },
    });
    expect(catalog.saves).toEqual([]);
  });

  it("rechaza una referencia con un formato inválido", async () => {
    const { create } = setup();
    expect(await create({ ...minimal, reference: "TN 512" })).toEqual({
      ok: false,
      error: { code: "reference.invalid", value: "TN 512" },
    });
  });

  it("rechaza una categoría que no existe", async () => {
    const { create } = setup();
    expect(await create({ ...minimal, categoryId: "no-existe" })).toEqual({
      ok: false,
      error: { code: "admin_product.category_not_found" },
    });
  });

  it("sin foto, nombre ni precio no crea nada y dice qué falta", async () => {
    const { catalog, create } = setup();
    const result = await create({ ...minimal, name: "", price: 0, images: [] });
    expect(result).toEqual({
      ok: false,
      error: {
        code: "product.invalid",
        issues: [
          { field: "name", code: "product.name_length" },
          { field: "price", code: "product.price_required" },
          { field: "images", code: "product.image_required" },
        ],
      },
    });
    expect(catalog.saves).toEqual([]);
  });

  it("si la base rechaza la sesión, lo informa", async () => {
    const catalog = writableCatalogFake(products);
    const create = makeCreateAdminProduct({
      products: catalog.products,
      categories: categoriesFake(categories),
      clock: fixedClock(TODAY_INSTANT),
      editor: rejectingEditor,
      newProductId: () => "x",
    });
    expect(await create(minimal)).toEqual({
      ok: false,
      error: { code: "catalog_write.unauthorized" },
    });
  });

  it("un generador de ids que devuelve vacío es un error de programación", async () => {
    const catalog = writableCatalogFake(products);
    const create = makeCreateAdminProduct({
      products: catalog.products,
      categories: categoriesFake(categories),
      clock: fixedClock(TODAY_INSTANT),
      editor: catalog.editor,
      newProductId: () => " ",
    });
    await expect(create(minimal)).rejects.toThrow();
  });
});
