import { describe, expect, it } from "vitest";

import { EMPTY_CATALOG_QUERY } from "../application";

import { activeFilterCount, type CatalogFilter, hasFilter, toggleFilter } from "./catalog-href";

describe("filtros que se prenden y se apagan (C4, C13, C20)", () => {
  it.each<[CatalogFilter, object]>([
    [{ kind: "category", slug: "impresoras" }, { categories: ["impresoras"] }],
    [{ kind: "condition", condition: "used" }, { conditions: ["used"] }],
    [{ kind: "onSale" }, { onSale: true }],
    [{ kind: "financing" }, { financing: true }],
  ])("%o se prende, cuenta como activo y se vuelve a apagar", (filter, expected) => {
    const on = toggleFilter(EMPTY_CATALOG_QUERY, filter);
    expect(on).toEqual({ ...EMPTY_CATALOG_QUERY, ...expected });
    expect(hasFilter(on, filter)).toBe(true);
    expect(activeFilterCount(on)).toBe(1);
    expect(toggleFilter(on, filter)).toEqual(EMPTY_CATALOG_QUERY);
    expect(hasFilter(EMPTY_CATALOG_QUERY, filter)).toBe(false);
  });

  it("el orden y la búsqueda no cuentan como filtros activos", () => {
    expect(activeFilterCount({ ...EMPTY_CATALOG_QUERY, sort: "newest", text: "tóner" })).toBe(0);
  });
});
