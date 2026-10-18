import { describe, expect, it } from "vitest";

import {
  parseCategoryId,
  parseProductId,
  parseProductReference,
  parseSlug,
  slugify,
} from "./identifiers";

describe("identificadores del catálogo", () => {
  it("normaliza la referencia comercial a mayúsculas", () => {
    expect(parseProductReference(" mf-4501-cn ")).toEqual({ ok: true, value: "MF-4501-CN" });
  });

  it.each(["", "-MF", "MF 4501", "Ñ-1", "A".repeat(33)])("rechaza la referencia %j", (value) => {
    expect(parseProductReference(value)).toEqual({
      ok: false,
      error: { code: "reference.invalid", value },
    });
  });

  it("valida slugs", () => {
    expect(parseSlug("plotter-24").ok).toBe(true);
    expect(parseSlug("Plotter-24").ok).toBe(false);
    expect(parseSlug("plotter--24").ok).toBe(false);
  });

  it("rechaza identificadores vacíos", () => {
    expect(parseProductId("  ")).toEqual({ ok: false, error: { code: "identifier.empty" } });
    expect(parseCategoryId("impresoras")).toEqual({ ok: true, value: "impresoras" });
  });

  it("genera slugs legibles sin tildes ni símbolos", () => {
    expect(slugify('Plotter de gran formato 24" B/N · Tóner')).toBe(
      "plotter-de-gran-formato-24-b-n-toner",
    );
  });

  it("no genera slugs vacíos", () => {
    expect(() => slugify("¿?")).toThrow(RangeError);
  });
});
