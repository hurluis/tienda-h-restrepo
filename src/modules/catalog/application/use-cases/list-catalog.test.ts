import { describe, expect, it } from "vitest";

import { fixedClock } from "@/shared/testing/fixed-clock";

import { calendarDate, cop } from "@/shared/kernel";

import { categories, products, TODAY_INSTANT } from "../../testing/catalog-fixture";
import { categoriesFake, productsFake } from "../../testing/in-memory-ports";
import {
  aCategory,
  aProduct,
  categoryId,
  productId,
  reference,
  slug,
} from "../../testing/product-builder";
import { type CatalogQuery, EMPTY_CATALOG_QUERY } from "../catalog-query";

import { makeListCatalog } from "./list-catalog";

/** La foto principal que `aProduct` pone por defecto: sin foto propia, el círculo usa la de un producto. */
const DEFAULT_PHOTO = "/images/productos/multifuncional-kyocera-ecosys-ma4000x/01.webp";

const listCatalog = makeListCatalog({
  products: productsFake(products),
  categories: categoriesFake(categories),
  clock: fixedClock(TODAY_INSTANT),
});

const refs = async (query: Partial<CatalogQuery>) =>
  (await listCatalog({ ...EMPTY_CATALOG_QUERY, ...query })).items.map((item) => item.reference);

describe("listCatalog", () => {
  it("nunca muestra productos ocultos y deja los agotados al final", async () => {
    expect(await refs({})).toEqual(["MC-3001F", "TN-401", "MF-4501-CN", "MF-4501", "MF-4501-SM"]);
  });

  it("filtra por categoría y condición combinadas (requisito C13)", async () => {
    expect(
      await refs({ categories: ["multifuncionales"], conditions: ["like_new", "used"] }),
    ).toEqual(["MF-4501-CN", "MF-4501-SM"]);
  });

  it("filtra ofertas y financiamiento (requisito C20)", async () => {
    expect(await refs({ onSale: true })).toEqual(["MC-3001F", "TN-401"]);
    expect(await refs({ financing: true })).toEqual(["MF-4501"]);
  });

  it("busca sin importar tildes ni mayúsculas, también por condición", async () => {
    expect(await refs({ text: "TONER" })).toEqual(["TN-401"]);
    expect(await refs({ text: "importada segunda" })).toEqual(["MF-4501-SM"]);
    expect(await refs({ text: "mf-4501-cn" })).toEqual(["MF-4501-CN"]);
  });

  it("busca por los nombres de condición que decidió el cliente (C12, C13, A6)", async () => {
    expect(await refs({ text: "reacondicionada" })).toEqual(["MF-4501-CN"]);
    expect(await refs({ text: "REACONDICIONADO" })).toEqual(["MF-4501-CN"]);
    expect(await refs({ text: "restaurada" })).toEqual(["MF-4501-CN"]);
    expect(await refs({ text: "restaurado" })).toEqual(["MF-4501-CN"]);
    expect(await refs({ text: "importada" })).toEqual(["MF-4501-SM"]);
    expect(await refs({ text: "importado" })).toEqual(["MF-4501-SM"]);
    expect(await refs({ text: "usada" })).toEqual(["MF-4501-SM"]);
    expect(await refs({ text: "usado" })).toEqual(["MF-4501-SM"]);
    expect(await refs({ text: "segunda" })).toEqual(["MF-4501-SM"]);
    expect(await refs({ text: "Importada de segunda" })).toEqual(["MF-4501-SM"]);
    expect(await refs({ text: "segunda mano" })).toEqual(["MF-4501-SM"]);
    expect(await refs({ text: "nueva" })).toEqual(["MC-3001F", "TN-401", "MF-4501"]);
  });

  it("buscar 'nuevo' ya no trae los reacondicionados (C12)", async () => {
    expect(await refs({ text: "nuevo" })).toEqual(["MC-3001F", "TN-401", "MF-4501"]);
  });

  it("ordena por precio y por fecha", async () => {
    expect(await refs({ sort: "price_asc" })).toEqual([
      "TN-401",
      "MF-4501-CN",
      "MF-4501",
      "MC-3001F",
      "MF-4501-SM",
    ]);
    expect(await refs({ sort: "price_desc" })).toEqual([
      "MC-3001F",
      "MF-4501",
      "MF-4501-CN",
      "TN-401",
      "MF-4501-SM",
    ]);
    expect(await refs({ sort: "newest" })).toEqual([
      "MF-4501-CN",
      "MC-3001F",
      "TN-401",
      "MF-4501",
      "MF-4501-SM",
    ]);
  });

  it("un producto con categoría inexistente sigue visible, al final y sin filtrarse por categoría", async () => {
    const orphan = aProduct({
      id: productId("orphan"),
      slug: slug("orphan"),
      reference: reference("ORF-1"),
      categoryId: categoryId("borrada"),
    });
    const list = makeListCatalog({
      products: productsFake([orphan, ...products]),
      categories: categoriesFake(categories),
      clock: fixedClock(TODAY_INSTANT),
    });
    const all = await list(EMPTY_CATALOG_QUERY);
    expect(all.items.find((item) => item.id === "orphan")?.category).toEqual({
      slug: "",
      name: "",
    });
    expect(all.items.filter((item) => item.status === "available").at(-1)?.id).toBe("orphan");
    const filtered = await list({ ...EMPTY_CATALOG_QUERY, categories: ["multifuncionales"] });
    expect(filtered.items.map((item) => item.id)).not.toContain("orphan");
  });

  it("entrega el precio vigente y los conteos de cada filtro", async () => {
    const page = await listCatalog(EMPTY_CATALOG_QUERY);
    const toner = page.items.find((item) => item.reference === "TN-401");
    expect(toner?.price).toEqual({
      amount: 245_700,
      regularAmount: 289_000,
      onSale: true,
      savings: 43_300,
      discountPercent: 15,
      offerEndsOn: "2026-10-31",
    });
    expect(page.facets).toEqual({
      categories: [
        {
          slug: "multifuncionales",
          name: "Multifuncionales",
          imageSrc: DEFAULT_PHOTO,
          productCount: 4,
        },
        {
          slug: "toneres-y-suministros",
          name: "Tóneres y suministros",
          imageSrc: DEFAULT_PHOTO,
          productCount: 1,
        },
      ],
      conditions: [
        { condition: "new", count: 3 },
        { condition: "like_new", count: 1 },
        { condition: "used", count: 1 },
      ],
      onSale: 2,
      financing: 1,
    });
  });

  const suministros = categoryId("toneres-y-suministros");
  const expiredOffer = aProduct({
    id: productId("exp"),
    slug: slug("exp"),
    reference: reference("EXP-1"),
    categoryId: suministros,
    price: cop(100_000),
    promotion: { price: cop(80_000), startsOn: null, endsOn: calendarDate("2026-10-15") },
  });
  const scheduledOffer = aProduct({
    id: productId("sch"),
    slug: slug("sch"),
    reference: reference("SCH-1"),
    categoryId: suministros,
    price: cop(100_000),
    promotion: {
      price: cop(50_000),
      startsOn: calendarDate("2026-10-20"),
      endsOn: calendarDate("2026-10-31"),
    },
  });
  const soldOutOnSale = aProduct({
    id: productId("sos"),
    slug: slug("sos"),
    reference: reference("SOS-1"),
    categoryId: suministros,
    status: "sold_out",
    price: cop(100_000),
    promotion: { price: cop(20_000), startsOn: null, endsOn: calendarDate("2026-10-31") },
  });
  const listWith = (list: Parameters<typeof productsFake>[0], cats = categories) =>
    makeListCatalog({
      products: productsFake(list),
      categories: categoriesFake(cats),
      clock: fixedClock(TODAY_INSTANT),
    });

  it("'En oferta' y su conteo excluyen ofertas vencidas y programadas (C18, C20)", async () => {
    const page = await listWith([...products, expiredOffer, scheduledOffer, soldOutOnSale])({
      ...EMPTY_CATALOG_QUERY,
      onSale: true,
    });
    expect(page.items.map((item) => item.reference)).toEqual(["MC-3001F", "TN-401", "SOS-1"]);
    expect(page.facets.onSale).toBe(3);
  });

  it("el filtro de categoría usa el slug de la URL, no el id interno (C4)", async () => {
    const category = aCategory({
      id: categoryId("cat-7"),
      slug: slug("impresoras-y-produccion"),
      name: "Impresoras y producción",
    });
    const product = aProduct({
      id: productId("x"),
      slug: slug("x"),
      categoryId: categoryId("cat-7"),
    });
    const list = listWith([product], [category]);
    expect(
      (await list({ ...EMPTY_CATALOG_QUERY, categories: ["impresoras-y-produccion"] })).total,
    ).toBe(1);
    expect((await list({ ...EMPTY_CATALOG_QUERY, categories: ["cat-7"] })).total).toBe(0);
  });

  it("ordena por el precio vigente, no por el normal", async () => {
    const onSale = aProduct({
      id: productId("a"),
      slug: slug("a"),
      reference: reference("AAA-1"),
      price: cop(300_000),
      promotion: { price: cop(200_000), startsOn: null, endsOn: calendarDate("2026-10-31") },
    });
    const regular = aProduct({
      id: productId("b"),
      slug: slug("b"),
      reference: reference("BBB-1"),
      price: cop(250_000),
    });
    const list = listWith([regular, onSale]);
    const order = async (sort: "price_asc" | "price_desc") =>
      (await list({ ...EMPTY_CATALOG_QUERY, sort })).items.map((item) => item.reference);
    expect(await order("price_asc")).toEqual(["AAA-1", "BBB-1"]);
    expect(await order("price_desc")).toEqual(["BBB-1", "AAA-1"]);
  });

  it("los empates se ordenan por referencia, sin depender del repositorio", async () => {
    const twin = (id: string, ref: string) =>
      aProduct({ id: productId(id), slug: slug(id), reference: reference(ref), price: cop(1_000) });
    const list = listWith([twin("z", "ZZZ-1"), twin("a", "AAA-1")]);
    const refsSorted = (await list({ ...EMPTY_CATALOG_QUERY, sort: "price_asc" })).items.map(
      (item) => item.reference,
    );
    expect(refsSorted).toEqual(["AAA-1", "ZZZ-1"]);
  });

  it("los conteos de cada filtro no cambian al filtrar", async () => {
    const all = await listCatalog(EMPTY_CATALOG_QUERY);
    const filtered = await listCatalog({
      ...EMPTY_CATALOG_QUERY,
      conditions: ["used"],
      onSale: true,
    });
    expect(filtered.facets).toEqual(all.facets);
  });

  it("las comas separan palabras de búsqueda", async () => {
    expect(await refs({ text: "toner, negro" })).toEqual(["TN-401"]);
  });

  it("busca también por nombre de categoría", async () => {
    expect(await refs({ text: "suministros" })).toEqual(["TN-401"]);
  });

  it("con orden 'newest' los agotados siguen al final aunque sean los más nuevos", async () => {
    const newestSoldOut = aProduct({
      id: productId("nso"),
      slug: slug("nso"),
      reference: reference("NSO-1"),
      status: "sold_out",
      createdOn: calendarDate("2026-10-16"),
    });
    const items = (
      await listWith([...products, newestSoldOut])({ ...EMPTY_CATALOG_QUERY, sort: "newest" })
    ).items;
    expect(items[0]?.reference).toBe("MF-4501-CN");
    expect(items.slice(-2).every((item) => item.status === "sold_out")).toBe(true);
  });
});

describe("catálogo agrupado por variantes", () => {
  const inGroup = (
    id: string,
    position: number,
    condition: "new" | "like_new",
    financing: boolean,
  ) =>
    aProduct({
      id: productId(id),
      slug: slug(id),
      reference: reference(id.toUpperCase()),
      condition,
      financing: { accepted: financing, note: "" },
      variant: { groupId: "group", options: { Condición: condition }, position },
    });
  const principal = inGroup("principal", 0, "new", false);
  const secondary = inGroup("secondary", 1, "like_new", true);
  const loose = aProduct({
    id: productId("loose"),
    slug: slug("loose"),
    reference: reference("LOOSE"),
  });
  const list = makeListCatalog({
    products: productsFake([secondary, principal, loose]),
    categories: categoriesFake(categories),
    clock: fixedClock(TODAY_INSTANT),
  });

  it("muestra una tarjeta por grupo y escoge la posición menor antes de ordenar por precio", async () => {
    const page = await list({ ...EMPTY_CATALOG_QUERY, sort: "price_asc" });
    expect(page.total).toBe(2);
    expect(page.items.map((item) => item.id)).toEqual(["loose", "principal"]);
    expect(page.items.find((item) => item.id === "principal")?.hasMoreOptions).toBe(true);
    expect(page.items.find((item) => item.id === "loose")?.hasMoreOptions).toBeUndefined();
  });
  it("el filtro escoge otra variante del grupo y los conteos cuentan grupos distintos", async () => {
    const filtered = await list({ ...EMPTY_CATALOG_QUERY, financing: true });
    expect(filtered.items.map((item) => item.id)).toEqual(["secondary"]);
    expect(filtered.items[0]?.hasMoreOptions).toBe(true);
    expect(filtered.facets.categories[0]?.productCount).toBe(2);
    expect(filtered.facets.conditions).toEqual([
      { condition: "new", count: 2 },
      { condition: "like_new", count: 1 },
      { condition: "used", count: 0 },
    ]);
    expect(filtered.facets.financing).toBe(1);
  });
  it("una variante oculta no crea tarjeta ni anuncia más opciones", async () => {
    const onlyVisible = makeListCatalog({
      products: productsFake([principal, { ...secondary, status: "hidden" }]),
      categories: categoriesFake(categories),
      clock: fixedClock(TODAY_INSTANT),
    });
    const page = await onlyVisible(EMPTY_CATALOG_QUERY);
    expect(page.total).toBe(1);
    expect(page.items[0]?.hasMoreOptions).toBeUndefined();
  });
});
