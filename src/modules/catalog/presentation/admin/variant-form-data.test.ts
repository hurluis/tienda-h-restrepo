import { describe, expect, it } from "vitest";

import { readVariantRequest, VARIANT_FIELDS as F } from "./variant-form-data";

function form(entries: readonly (readonly [string, string | Blob])[]) {
  const data = new FormData();
  for (const [key, value] of entries) data.append(key, value);
  return data;
}

describe("formularios de variantes", () => {
  it("lee el nombre, las dimensiones y el orden explícito de los miembros", () => {
    expect(
      readVariantRequest(
        form([
          [F.operation, "save"],
          [F.groupId, "g"],
          [F.name, "Resmas"],
          [F.dimension, "Tamaño"],
          [F.member, "b"],
          [F.member, "a"],
          [F.memberOption("b", 0), "Oficio"],
          [F.memberOption("a", 0), "Carta"],
        ]),
      ),
    ).toEqual({
      operation: "save",
      input: {
        id: "g",
        name: "Resmas",
        dimensions: ["Tamaño"],
        variants: [
          { productId: "b", options: { Tamaño: "Oficio" } },
          { productId: "a", options: { Tamaño: "Carta" } },
        ],
      },
    });
  });

  it("permite crear un grupo vacío y quitar todos los miembros sin borrar sus productos", () => {
    expect(
      readVariantRequest(
        form([
          [F.operation, "save"],
          [F.name, "Papel"],
          [F.dimension, "Tamaño"],
        ]),
      ),
    ).toEqual({
      operation: "save",
      input: { id: undefined, name: "Papel", dimensions: ["Tamaño"], variants: [] },
    });
  });

  it("asigna a un grupo y permite dejar el producto sin grupo", () => {
    expect(
      readVariantRequest(
        form([
          [F.operation, "assign"],
          [F.productId, "p"],
          [F.groupId, "g"],
          [F.dimension, "Color"],
          [F.option(0), "Verde"],
        ]),
      ),
    ).toEqual({
      operation: "assign",
      input: { productId: "p", groupId: "g", options: { Color: "Verde" } },
    });
    expect(
      readVariantRequest(
        form([
          [F.operation, "assign"],
          [F.productId, "p"],
          [F.groupId, ""],
        ]),
      ),
    ).toEqual({
      operation: "assign",
      input: { productId: "p", groupId: null, options: {} },
    });
  });

  it("la copia envía solo el producto y los valores, nunca precio ni identidad nuevos del navegador", () => {
    expect(
      readVariantRequest(
        form([
          [F.operation, "duplicate"],
          [F.productId, "p"],
          [F.dimension, "Color"],
          [F.option(0), "Azul"],
          ["price", "1"],
        ]),
      ),
    ).toEqual({
      operation: "duplicate",
      input: { productId: "p", options: { Color: "Azul" } },
    });
  });

  it("borrar identifica el grupo", () => {
    expect(
      readVariantRequest(
        form([
          [F.operation, "delete"],
          [F.groupId, "g"],
        ]),
      ),
    ).toEqual({ operation: "delete", groupId: "g" });
    expect(readVariantRequest(form([[F.operation, "delete"]]))).toBeNull();
  });

  it.each(
    (
      [
        [],
        [[F.operation, "alterado"]],
        [[F.operation, "save"]],
        [
          [F.operation, "save"],
          [F.name, "Papel"],
          [F.member, "p"],
          [F.dimension, "Tamaño"],
        ],
        [
          [F.operation, "duplicate"],
          [F.productId, "p"],
          [F.dimension, "Color"],
        ],
        [[F.operation, "assign"]],
        [
          [F.operation, "save"],
          [F.name, "Papel"],
          ...["a", "b", "c", "d"].map((dimension) => [F.dimension, dimension]),
        ],
      ] as string[][][]
    ).map((entries) => ({ entries })),
  )("rechaza formularios incompletos o alterados %#", ({ entries }) => {
    expect(readVariantRequest(form(entries.map(([key, value]) => [key!, value!])))).toBeNull();
  });

  it("rechaza archivos donde espera texto", () => {
    const blob = new Blob(["x"]);
    for (const entries of [
      [
        [F.operation, "save"],
        [F.name, "Grupo"],
        [F.dimension, blob],
      ],
      [
        [F.operation, "save"],
        [F.name, "Grupo"],
        [F.member, blob],
      ],
      [
        [F.operation, "save"],
        [F.name, blob],
      ],
    ] as [string, string | Blob][][])
      expect(readVariantRequest(form(entries))).toBeNull();
  });
});
