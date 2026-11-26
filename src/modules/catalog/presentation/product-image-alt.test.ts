import { describe, expect, it } from "vitest";

import { productImageAlt } from "./product-image-alt";

describe("productImageAlt", () => {
  it("incluye el nombre y conserva una vista conocida", () => {
    expect(productImageAlt("Ricoh P 502", "Vista lateral", 1, 3)).toBe(
      "Ricoh P 502: Vista lateral, foto 2 de 3",
    );
  });
  it("no repite el nombre presente en la descripción", () => {
    expect(productImageAlt("Ricoh P 502", "ricoh p 502 desde atrás")).toBe(
      "ricoh p 502 desde atrás",
    );
    expect(productImageAlt("Ricoh P 502", "Ricoh")).toBe("Ricoh P 502");
  });
  it("cubre texto vacío y diferencia índices y contextos sin inventar la vista", () => {
    expect(productImageAlt("Tóner", "  ")).toBe("Tóner");
    expect(productImageAlt("Tóner", "", 1, 2, "thumbnail")).toBe("Miniatura: Tóner, foto 2 de 2");
    expect(productImageAlt("Tóner", "", 0, 2, "expanded")).toBe("Ampliación: Tóner, foto 1 de 2");
  });
  it("quita el número antiguo antes de numerar una galería o mostrar una tarjeta", () => {
    expect(productImageAlt("Guillotina Hispania", "Guillotina Hispania, foto 2", 1, 2)).toBe(
      "Guillotina Hispania, foto 2 de 2",
    );
    expect(productImageAlt("Guillotina Hispania", "Guillotina Hispania, foto 2")).toBe(
      "Guillotina Hispania",
    );
    expect(productImageAlt("Guillotina Hispania", "Vista lateral, foto 12  ")).toBe(
      "Guillotina Hispania: Vista lateral",
    );
  });
});
