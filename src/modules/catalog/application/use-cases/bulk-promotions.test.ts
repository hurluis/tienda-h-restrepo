import { describe, expect, it } from "vitest";

import { calendarDate, cop } from "@/shared/kernel";
import { fixedClock } from "@/shared/testing/fixed-clock";

import {
  categories,
  featuredMfp,
  hiddenProduct,
  mfLikeNew,
  mfNew,
  mfUsedSoldOut,
  products,
  TODAY_INSTANT,
  tonerOnSale,
} from "../../testing/catalog-fixture";
import {
  categoriesFake,
  rejectingEditor,
  writableCatalogFake,
} from "../../testing/in-memory-ports";
import { aProduct, productId, reference, slug } from "../../testing/product-builder";

import { makeApplyBulkDiscount } from "./apply-bulk-discount";
import { makeRemoveBulkPromotion } from "./remove-bulk-promotion";

function setup(initial = products, editor?: typeof rejectingEditor) {
  const catalog = writableCatalogFake(initial);
  const deps = {
    products: catalog.products,
    categories: categoriesFake(categories),
    clock: fixedClock(TODAY_INSTANT),
    editor: editor ?? catalog.editor,
  };
  return {
    catalog,
    apply: makeApplyBulkDiscount(deps),
    remove: makeRemoveBulkPromotion(deps),
  };
}

const tenPercent = { kind: "percentage", percent: 10 } as const;
const endOfMonth = { startsOn: null, endsOn: "2026-10-31" };
const untilEnd = { period: endOfMonth };

describe("descuento a varios productos (A13)", () => {
  it("a una categoría: todos los visibles en una sola escritura, sin los ocultos", async () => {
    const { catalog, apply } = setup();
    const result = await apply({
      target: { categoryId: "multifuncionales" },
      discount: tenPercent,
      ...untilEnd,
    });
    expect(result).toEqual({ ok: true, value: { changed: 4, skipped: [] } });
    expect(catalog.saves).toHaveLength(1);
    expect(catalog.saves[0]?.map((product) => product.reference)).toEqual([
      "MC-3001F",
      "MF-4501",
      "MF-4501-CN",
      "MF-4501-SM",
    ]);
    const [saved] = await catalog.products.findByIds([mfNew.id]);
    expect(saved?.promotion).toEqual({
      price: 14_310_000,
      startsOn: null,
      endsOn: calendarDate("2026-10-31"),
    });
    expect((await catalog.products.findByIds([hiddenProduct.id]))[0]?.promotion).toBeNull();
  });

  it("reemplaza las ofertas que ya tenían", async () => {
    const { catalog, apply } = setup();
    await apply({
      target: { categoryId: "toneres-y-suministros" },
      discount: tenPercent,
      ...untilEnd,
    });
    expect((await catalog.products.findByIds([tonerOnSale.id]))[0]?.promotion?.price).toBe(260_100);
  });

  it("a una selección, aunque estén ocultos; informa los que no existen", async () => {
    const { catalog, apply } = setup();
    const result = await apply({
      target: { productIds: [hiddenProduct.id, mfLikeNew.id, "no-existe", mfLikeNew.id] },
      discount: tenPercent,
      ...untilEnd,
    });
    expect(result).toEqual({
      ok: true,
      value: {
        changed: 2,
        skipped: [
          {
            id: "no-existe",
            reference: null,
            name: null,
            reason: { code: "admin_product.not_found" },
          },
        ],
      },
    });
    expect(catalog.saves).toHaveLength(1);
  });

  it("omite con su motivo los productos en que el descuento no aplica y guarda los demás", async () => {
    const cheap = aProduct({
      id: productId("barato"),
      reference: reference("BAR-1"),
      slug: slug("barato"),
      price: cop(1_000),
    });
    const { catalog, apply } = setup([mfNew, cheap]);
    const result = await apply({
      target: { productIds: [mfNew.id, cheap.id] },
      discount: { kind: "percentage", percent: 1 },
      ...untilEnd,
    });
    expect(result).toEqual({
      ok: true,
      value: {
        changed: 1,
        skipped: [
          {
            id: "barato",
            reference: "BAR-1",
            name: cheap.name,
            reason: { code: "promotion.not_a_discount" },
          },
        ],
      },
    });
    expect(catalog.saves[0]?.map((product) => product.id)).toEqual([mfNew.id]);
  });

  it("con precio final, omite los que quedarían con más del 90 % o sin descuento", async () => {
    const { apply } = setup();
    const result = await apply({
      target: { productIds: [tonerOnSale.id, featuredMfp.id] },
      discount: { kind: "final_price", price: 1_000_000 },
      ...untilEnd,
    });
    expect(result.ok && result.value.skipped.map((skip) => [skip.reference, skip.reason])).toEqual([
      ["MC-3001F", { code: "promotion.discount_too_large", maxPercent: 90 }],
      ["TN-401", { code: "promotion.not_a_discount" }],
    ]);
  });

  it("un porcentaje que redondea a cero solo omite ese producto", async () => {
    const tiny = aProduct({
      id: productId("tiny"),
      reference: reference("TINY-1"),
      slug: slug("tiny"),
      price: cop(100),
    });
    const { apply } = setup([tiny]);
    const result = await apply({
      target: { productIds: [tiny.id] },
      discount: { kind: "percentage", percent: 90 },
      ...untilEnd,
    });
    expect(result.ok && result.value).toEqual({
      changed: 0,
      skipped: [
        {
          id: "tiny",
          reference: "TINY-1",
          name: tiny.name,
          reason: { code: "promotion.invalid_price" },
        },
      ],
    });
  });

  it("ids vacíos cuentan como inexistentes y no se buscan", async () => {
    const { apply } = setup();
    const result = await apply({
      target: { productIds: [" "] },
      discount: tenPercent,
      ...untilEnd,
    });
    expect(result.ok && result.value).toEqual({
      changed: 0,
      skipped: [
        { id: " ", reference: null, name: null, reason: { code: "admin_product.not_found" } },
      ],
    });
  });

  it("si nada cambia, no escribe", async () => {
    const { catalog, apply } = setup();
    await apply({ target: { productIds: ["no-existe"] }, discount: tenPercent, ...untilEnd });
    expect(catalog.saves).toEqual([]);
  });

  it.each([
    [
      { kind: "percentage", percent: 95 },
      endOfMonth,
      { code: "promotion.invalid_percent", min: 1, max: 90 },
    ],
    [{ kind: "final_price", price: 0 }, endOfMonth, { code: "promotion.invalid_price" }],
    [tenPercent, { startsOn: null, endsOn: "2026-10-15" }, { code: "promotion.already_ended" }],
    [
      tenPercent,
      { startsOn: "2026-11-05", endsOn: "2026-10-31" },
      { code: "promotion.invalid_period" },
    ],
    [
      tenPercent,
      { startsOn: null, endsOn: "" },
      { code: "admin_product.invalid_date", field: "endsOn" },
    ],
  ] as const)(
    "un error común a todos detiene el descuento: %o %o",
    async (discount, period, error) => {
      const { catalog, apply } = setup();
      expect(await apply({ target: { categoryId: "multifuncionales" }, discount, period })).toEqual(
        {
          ok: false,
          error,
        },
      );
      expect(catalog.saves).toEqual([]);
    },
  );

  it("rechaza una categoría inexistente, una sin productos visibles o una selección vacía", async () => {
    const { apply } = setup([hiddenProduct]);
    expect(
      await apply({ target: { categoryId: "no-existe" }, discount: tenPercent, ...untilEnd }),
    ).toEqual({ ok: false, error: { code: "admin_product.category_not_found" } });
    expect(
      await apply({
        target: { categoryId: "multifuncionales" },
        discount: tenPercent,
        ...untilEnd,
      }),
    ).toEqual({ ok: false, error: { code: "bulk.no_products" } });
    expect(await apply({ target: { productIds: [] }, discount: tenPercent, ...untilEnd })).toEqual({
      ok: false,
      error: { code: "bulk.no_products" },
    });
  });

  it("si la base rechaza la sesión, lo informa", async () => {
    const { apply } = setup(products, rejectingEditor);
    expect(
      await apply({
        target: { categoryId: "toneres-y-suministros" },
        discount: tenPercent,
        ...untilEnd,
      }),
    ).toEqual({ ok: false, error: { code: "catalog_write.unauthorized" } });
  });
});

describe("quitar ofertas a varios productos (A12, A13)", () => {
  it("quita las de toda la categoría, también de los ocultos, en una sola escritura", async () => {
    const hiddenOnSale = {
      ...hiddenProduct,
      promotion: { price: cop(15_000_000), startsOn: null, endsOn: calendarDate("2026-10-31") },
    };
    const { catalog, remove } = setup([featuredMfp, mfNew, hiddenOnSale, mfUsedSoldOut]);
    const result = await remove({ target: { categoryId: "multifuncionales" } });
    expect(result.ok && result.value.changed).toBe(2);
    expect(result.ok && result.value.skipped.map((skip) => [skip.reference, skip.reason])).toEqual([
      ["MF-4501", { code: "promotion.none" }],
      ["MF-4501-SM", { code: "promotion.none" }],
    ]);
    expect(catalog.saves).toHaveLength(1);
    const after = await catalog.products.findByIds([featuredMfp.id, hiddenOnSale.id]);
    expect(after.map((product) => product.promotion)).toEqual([null, null]);
  });

  it("de una selección; si ninguno tenía oferta no escribe", async () => {
    const { catalog, remove } = setup();
    const result = await remove({ target: { productIds: [mfNew.id] } });
    expect(result.ok && result.value.changed).toBe(0);
    expect(catalog.saves).toEqual([]);
  });

  it("si la base rechaza la sesión, lo informa", async () => {
    const { remove } = setup(products, rejectingEditor);
    expect(await remove({ target: { productIds: [tonerOnSale.id] } })).toEqual({
      ok: false,
      error: { code: "catalog_write.unauthorized" },
    });
  });

  it("rechaza una categoría inexistente", async () => {
    const { remove } = setup();
    expect(await remove({ target: { categoryId: "no-existe" } })).toEqual({
      ok: false,
      error: { code: "admin_product.category_not_found" },
    });
  });
});
