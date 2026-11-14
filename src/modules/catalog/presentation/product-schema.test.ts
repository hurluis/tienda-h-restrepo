import { describe, expect, it } from "vitest";

import { productGroupId, schemaDimension, variantProperties } from "./product-schema";
import { conditionDefinitions } from "./seo-content";

describe("propiedades de variantes en schema.org", () => {
  it.each([
    ["Color", "color"],
    [" TAMAÑO ", "size"],
    ["Talla", "size"],
    ["Material", "material"],
    ["Patrón", "pattern"],
    ["Estampado", "pattern"],
    ["Condición", "itemCondition"],
    ["Capacidad", undefined],
    ["constructor", undefined],
    ["__proto__", undefined],
  ])("mapea %s a %s", (name, expected) => expect(schemaDimension(name)).toBe(expected));

  it("mantiene las dimensiones sin equivalente como propiedades adicionales", () => {
    expect(
      variantProperties({
        Color: "Rojo",
        Tamaño: "A4",
        Capacidad: "500 hojas",
        Condición: "Nuevo",
      }),
    ).toEqual({
      color: "Rojo",
      size: "A4",
      additionalProperty: [{ "@type": "PropertyValue", name: "Capacidad", value: "500 hojas" }],
    });
    expect(variantProperties({ Material: "Papel" })).toEqual({ material: "Papel" });
    expect(variantProperties({})).toEqual({});
  });

  it("usa un identificador estable de grupo sin inventar una página de grupo", () => {
    expect(productGroupId("https://tienda.test", "grupo/1")).toBe(
      "https://tienda.test/#grupo-grupo%2F1",
    );
  });

  it("exporta las definiciones que se muestran en la tienda", () => {
    expect(conditionDefinitions()).toEqual([
      { condition: "new", label: "Nuevo", description: "Producto sin uso." },
      {
        condition: "like_new",
        label: "Reacondicionada",
        description:
          "Equipo usado que nuestro taller revisó y restauró antes de ponerlo a la venta.",
      },
      {
        condition: "used",
        label: "Importada de segunda",
        description: "Equipo usado traído de otro país. Puede tener señales de uso.",
      },
    ]);
  });
});
