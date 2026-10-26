import { describe, expect, it } from "vitest";

import {
  CONDITION_DESCRIPTIONS,
  CONDITION_LABELS,
  isUniquePieceCondition,
  PRODUCT_CONDITIONS,
} from "./product-condition";

describe("condiciones del producto (C12, C13, A6)", () => {
  it("conserva los códigos internos que viajan en la URL", () => {
    expect(PRODUCT_CONDITIONS).toEqual(["new", "like_new", "used"]);
  });

  it("los rótulos son los que decidió el cliente (C12)", () => {
    expect(CONDITION_LABELS).toEqual({
      new: "Nuevo",
      like_new: "Reacondicionada",
      used: "Importada de segunda",
    });
  });

  it("las descripciones son neutras: sin garantías ni plazos (C12)", () => {
    expect(CONDITION_DESCRIPTIONS).toEqual({
      new: "Producto sin uso.",
      like_new: "Equipo usado que nuestro taller revisó y restauró antes de ponerlo a la venta.",
      used: "Equipo usado traído de otro país. Puede tener señales de uso.",
    });
    for (const description of Object.values(CONDITION_DESCRIPTIONS)) {
      expect(description).not.toMatch(/garant|\d|meses|días/i);
    }
  });

  it("ya no queda ningún rótulo antiguo (C12, C13)", () => {
    const texts = [...Object.values(CONDITION_LABELS), ...Object.values(CONDITION_DESCRIPTIONS)];
    for (const text of texts) expect(text).not.toMatch(/como nuevo|segunda mano/i);
  });

  it("todas las condiciones tienen rótulo y descripción", () => {
    for (const condition of PRODUCT_CONDITIONS) {
      expect(CONDITION_LABELS[condition]).not.toBe("");
      expect(CONDITION_DESCRIPTIONS[condition]).not.toBe("");
    }
  });

  it("solo la condición nueva admite varias unidades (C15)", () => {
    expect(PRODUCT_CONDITIONS.map(isUniquePieceCondition)).toEqual([false, true, true]);
  });
});
