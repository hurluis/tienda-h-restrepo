import { describe, expect, it } from "vitest";

import { calendarDate, cop } from "@/shared/kernel";
import { fixedClock } from "@/shared/testing/fixed-clock";

import { categories, products, TODAY_INSTANT } from "../../testing/catalog-fixture";
import { categoriesFake, productsFake } from "../../testing/in-memory-ports";
import { aProduct, categoryId, productId, reference, slug } from "../../testing/product-builder";

import { makeListAdminProducts } from "./list-admin-products";

const listWith = (list = products) =>
  makeListAdminProducts({
    products: productsFake(list),
    categories: categoriesFake(categories),
    clock: fixedClock(TODAY_INSTANT),
  });

const refs = async (query: Parameters<ReturnType<typeof listWith>>[0] = {}) =>
  (await listWith()(query)).items.map((item) => item.reference);

describe("listAdminProducts (A7)", () => {
  it("muestra todos los productos, también los ocultos, por categoría y referencia", async () => {
    expect(await refs()).toEqual([
      "HID-1",
      "MC-3001F",
      "MF-4501",
      "MF-4501-CN",
      "MF-4501-SM",
      "TN-401",
    ]);
  });

  it("busca por nombre o referencia sin importar tildes ni mayúsculas", async () => {
    expect(await refs({ search: "TONER" })).toEqual(["TN-401"]);
    expect(await refs({ search: "mf-4501-cn" })).toEqual(["MF-4501-CN"]);
    expect(await refs({ search: "  multifuncional  finalizador " })).toEqual(["MC-3001F"]);
    expect(await refs({ search: "zzz" })).toEqual([]);
  });

  it("no busca por categoría ni condición: solo nombre y referencia", async () => {
    expect(await refs({ search: "suministros" })).toEqual([]);
  });

  it("filtra por categoría, estado y condición combinados", async () => {
    expect(await refs({ categoryId: "toneres-y-suministros" })).toEqual(["TN-401"]);
    expect(await refs({ status: "hidden" })).toEqual(["HID-1"]);
    expect(await refs({ status: "sold_out", condition: "used" })).toEqual(["MF-4501-SM"]);
    expect(await refs({ categoryId: "multifuncionales", condition: "like_new" })).toEqual([
      "MF-4501-CN",
    ]);
  });

  it("cuenta por estado y ofertas vigentes sobre todo el catálogo, aunque haya filtros", async () => {
    const list = await listWith()({ search: "toner" });
    expect(list.counts).toEqual({ available: 4, sold_out: 1, hidden: 1 });
    expect(list.onSaleCount).toBe(2);
    expect(list.categories.map((category) => category.id)).toEqual([
      "multifuncionales",
      "toneres-y-suministros",
    ]);
    expect(list.today).toBe("2026-10-16");
  });

  it("resume cada fila: precio normal, precio de hoy, oferta con su fin, destacado y foto", async () => {
    const [toner] = (await listWith()({ search: "TN-401" })).items;
    expect(toner).toEqual({
      id: "toner",
      reference: "TN-401",
      slug: "toner-tn-401",
      name: "Tóner negro alto rendimiento",
      category: { id: "toneres-y-suministros", name: "Tóneres y suministros" },
      condition: "new",
      status: "available",
      image: {
        src: "/images/productos/multifuncional-kyocera-ecosys-ma4000x/01.webp",
        alt: "Multifuncional",
      },
      price: 289_000,
      currentPrice: 245_700,
      promotion: {
        price: 245_700,
        startsOn: null,
        endsOn: "2026-10-31",
        status: "active",
        discountPercent: 15,
      },
      featured: null,
      financing: { accepted: false, note: "" },
    });
    const [featured] = (await listWith()({ search: "MC-3001F" })).items;
    expect(featured?.featured).toEqual({
      since: "2026-10-12",
      until: "2026-10-30",
      ended: false,
      onHome: true,
    });
  });

  it("distingue ofertas programadas y vencidas, que no cambian el precio de hoy", async () => {
    const scheduled = aProduct({
      id: productId("sch"),
      reference: reference("SCH-1"),
      slug: slug("sch"),
      price: cop(100_000),
      promotion: {
        price: cop(80_000),
        startsOn: calendarDate("2026-10-20"),
        endsOn: calendarDate("2026-10-31"),
      },
    });
    const ended = aProduct({
      id: productId("end"),
      reference: reference("END-1"),
      slug: slug("end"),
      price: cop(100_000),
      promotion: { price: cop(80_000), startsOn: null, endsOn: calendarDate("2026-10-15") },
      featured: { since: calendarDate("2026-10-01"), until: calendarDate("2026-10-10") },
    });
    const list = await listWith([scheduled, ended])();
    expect(
      list.items.map((item) => [item.reference, item.promotion?.status, item.currentPrice]),
    ).toEqual([
      ["END-1", "ended", 100_000],
      ["SCH-1", "scheduled", 100_000],
    ]);
    expect(list.items[0]?.featured).toMatchObject({ ended: true, onHome: false });
    expect(list.onSaleCount).toBe(0);
  });

  it("un destacado oculto no se ve en el inicio", async () => {
    const [hidden] = (await listWith()({ status: "hidden" })).items;
    expect(hidden?.featured).toMatchObject({ ended: false, onHome: false });
  });

  it("un producto con categoría borrada va al final, con el nombre de categoría vacío", async () => {
    const orphan = aProduct({
      id: productId("orphan"),
      reference: reference("AAA-1"),
      slug: slug("orphan"),
      categoryId: categoryId("borrada"),
    });
    const list = await listWith([orphan, ...products])();
    expect(list.items.at(-1)).toMatchObject({
      reference: "AAA-1",
      category: { id: "borrada", name: "" },
    });
  });
});
