import { describe, expect, it } from "vitest";

import { reference, slug } from "../testing/product-builder";

import { nextProductReference, referencePrefix, uniqueSlug } from "./product-identity";

describe("referencia generada (A2, ADR-0014 punto 5)", () => {
  it("usa las tres primeras letras del slug de la categoría y empieza en 001", () => {
    expect(nextProductReference(slug("multifuncionales"), [])).toBe("MUL-001");
  });

  it("ignora los guiones del slug al tomar el prefijo", () => {
    expect(referencePrefix(slug("a-3-plotters"))).toBe("A3P");
    expect(nextProductReference(slug("tv"), [])).toBe("TV-001");
  });

  it("sigue al consecutivo más alto de ese prefijo y nunca repite uno existente", () => {
    const taken = [
      reference("MUL-001"),
      reference("MUL-007"),
      reference("MUL-7A"),
      reference("MULTI-900"),
      reference("IMP-050"),
      reference("MUL-002-B"),
    ];
    expect(nextProductReference(slug("multifuncionales"), taken)).toBe("MUL-008");
  });

  it("pasado el 999 sigue con más dígitos", () => {
    expect(nextProductReference(slug("impresoras"), [reference("IMP-999")])).toBe("IMP-1000");
  });
});

describe("slug único (A2)", () => {
  it("si el slug está libre lo deja igual", () => {
    expect(uniqueSlug(slug("toner-tn-401"), new Set(["otro"]))).toBe("toner-tn-401");
  });

  it("si ya existe agrega -2, -3…", () => {
    const taken = new Set(["toner-tn-401", "toner-tn-401-2"]);
    expect(uniqueSlug(slug("toner-tn-401"), taken)).toBe("toner-tn-401-3");
    expect(uniqueSlug(slug("toner"), new Set(["toner"]))).toBe("toner-2");
  });
});
