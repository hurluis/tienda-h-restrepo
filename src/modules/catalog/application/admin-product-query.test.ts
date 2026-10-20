import { describe, expect, it } from "vitest";

import type { AdminProductSummaryDto } from "./admin-dto";
import { filterAdminProducts, matchesAdminQuery } from "./admin-product-query";

const row = (overrides: Partial<AdminProductSummaryDto>): AdminProductSummaryDto => ({
  id: "p",
  reference: "MF-4501",
  slug: "mf-4501",
  name: "Multifuncional láser",
  category: { id: "multifuncionales", name: "Multifuncionales" },
  condition: "new",
  status: "available",
  image: { src: "/a.webp", alt: "" },
  price: 100,
  currentPrice: 100,
  promotion: null,
  featured: null,
  financing: { accepted: false, note: "" },
  ...overrides,
});

describe("filtro de la lista del panel (A7)", () => {
  it("sin consulta muestra todo", () => {
    expect(matchesAdminQuery(row({}), {})).toBe(true);
  });

  it("todas las palabras deben estar en el nombre o la referencia", () => {
    expect(matchesAdminQuery(row({}), { search: "LASER 4501" })).toBe(true);
    expect(matchesAdminQuery(row({}), { search: "láser, mf" })).toBe(true);
    expect(matchesAdminQuery(row({}), { search: "láser color" })).toBe(false);
  });

  it("conserva el tipo de las filas que filtra", () => {
    const rows = [
      { ...row({ id: "a", status: "hidden" }), editHref: "/a" },
      { ...row({ id: "b" }), editHref: "/b" },
    ];
    expect(filterAdminProducts(rows, { status: "hidden" }).map((item) => item.editHref)).toEqual([
      "/a",
    ]);
  });
});
