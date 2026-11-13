import { describe, expect, it } from "vitest";
import { calendarDate } from "@/shared/kernel";
import { aProduct, productId, slug } from "../testing/product-builder";
import {
  buildVariantSelector,
  collapseVariantGroups,
  createVariantGroup,
  validateVariant,
  validateVariantMembers,
  type VariantGroup,
} from "./variant-group";
import type { ProductVariant } from "./product-variant";
import { createProduct } from "./product";

const group: VariantGroup = {
  id: "paper",
  name: "Resma",
  dimensions: ["Tamaño", "Color"],
  createdOn: calendarDate("2026-11-13"),
};
const variant = (
  id: string,
  size: string,
  color: string,
  position: number,
  status: "available" | "sold_out" | "hidden" = "available",
) =>
  aProduct({
    id: productId(id),
    slug: slug(id),
    status,
    variant: { groupId: group.id, options: { Tamaño: size, Color: color }, position },
  });

describe("grupos de variantes", () => {
  it("normaliza el nombre y los nombres de dimensión", () => {
    expect(
      createVariantGroup({ ...group, name: " Resma ", dimensions: [" Tamaño "] }),
    ).toMatchObject({ ok: true, value: { name: "Resma", dimensions: ["Tamaño"] } });
  });
  it.each(
    [[], [""], ["Tamaño", " Tamaño "], ["A", "B", "C", "D"], ["a".repeat(41)]].map(
      (dimensions) => ({ dimensions }),
    ),
  )("rechaza dimensiones inválidas %j", ({ dimensions }) => {
    expect(createVariantGroup({ ...group, dimensions })).toEqual({
      ok: false,
      error: { code: "variant.invalid_dimensions" },
    });
  });
  it.each([{ id: "" }, { name: " " }, { name: "a".repeat(121) }])(
    "rechaza un grupo sin identidad o nombre válido",
    (changes) => {
      expect(createVariantGroup({ ...group, ...changes })).toMatchObject({
        ok: false,
        error: { code: "variant.invalid_group" },
      });
    },
  );
  it("exige exactamente las dimensiones y valores no vacíos de hasta 40 caracteres", () => {
    for (const options of [
      { Tamaño: "Carta" },
      { Tamaño: "Carta", Color: "" },
      { Tamaño: "Carta", Color: "a".repeat(41) },
      { Tamaño: "Carta", Color: "Blanco", Otra: "x" },
    ] as Readonly<Record<string, string>>[]) {
      expect(validateVariant(group, { groupId: group.id, options, position: 0 }).ok).toBe(false);
    }
    expect(
      validateVariant(group, {
        groupId: "otro",
        options: { Tamaño: "Carta", Color: "Blanco" },
        position: 0,
      }).ok,
    ).toBe(false);
    expect(
      validateVariant(group, {
        groupId: group.id,
        options: { Tamaño: " Carta ", Color: "Blanco" },
        position: 0,
      }),
    ).toMatchObject({ ok: true, value: { options: { Tamaño: "Carta", Color: "Blanco" } } });
  });
  it.each([-1, 0.5, Infinity])("exige posición entera no negativa %s", (position) => {
    expect(
      validateVariant(group, {
        groupId: group.id,
        options: { Tamaño: "Carta", Color: "Blanco" },
        position,
      }),
    ).toMatchObject({ ok: false, error: { code: "variant.invalid_position" } });
  });
  it("impide dos combinaciones iguales independientemente del orden de sus claves", () => {
    const first = variant("a", "Carta", "Blanco", 0);
    const duplicate = aProduct({
      id: productId("b"),
      variant: { groupId: group.id, options: { Color: "Blanco", Tamaño: "Carta" }, position: 1 },
    });
    expect(validateVariantMembers(group, [first, duplicate])).toMatchObject({
      ok: false,
      error: { code: "variant.duplicate_options" },
    });
    expect(validateVariantMembers(group, [first, variant("b", "Oficio", "Blanco", 1)])).toEqual({
      ok: true,
      value: undefined,
    });
    expect(validateVariantMembers(group, [aProduct()]).ok).toBe(false);
    expect(validateVariantMembers(group, [variant("a", "Carta", "Blanco", -1)]).ok).toBe(false);
    expect(
      validateVariantMembers(group, [first, variant("a", "Oficio", "Blanco", 1)]),
    ).toMatchObject({ ok: false, error: { code: "variant.invalid_order" } });
    expect(
      validateVariantMembers(group, [first, variant("b", "Oficio", "Blanco", 0)]),
    ).toMatchObject({ ok: false, error: { code: "variant.invalid_order" } });
  });
  it("createProduct rechaza los metadatos incoherentes de una variante", () => {
    for (const changes of [
      { groupId: "" },
      { position: -1 },
      { position: 0.5 },
      { options: {} },
      { options: { "": "x" } },
      { options: { Tamaño: "" } },
      { options: { Tamaño: "a".repeat(41) } },
      { options: { A: "1", B: "2", C: "3", D: "4" } },
    ] as Partial<ProductVariant>[]) {
      expect(
        createProduct(
          aProduct({
            variant: { groupId: group.id, options: { Tamaño: "Carta" }, position: 0, ...changes },
          }),
        ),
      ).toMatchObject({ ok: false, error: { issues: [{ code: "product.variant_invalid" }] } });
    }
    expect(createProduct(variant("a", "Carta", "Blanco", 0)).ok).toBe(true);
  });
});

describe("selector puro de variantes", () => {
  const current = variant("current", "Carta", "Blanco", 2);
  const products = [
    variant("other-color", "Oficio", "Negro", 0),
    variant("matching", "Oficio", "Blanco", 3),
    current,
    variant("sold", "Cuaderno", "Azul", 4, "sold_out"),
    variant("hidden", "A3", "Verde", 5, "hidden"),
  ];
  it("elige la coincidencia en más dimensiones aunque su posición sea posterior", () => {
    const selector = buildVariantSelector(group, current, products);
    expect(selector[0]).toEqual({
      dimension: "Tamaño",
      currentValue: "Carta",
      values: [
        { value: "Oficio", slug: "matching", isCurrent: false, status: "available" },
        { value: "Carta", slug: "current", isCurrent: true, status: "available" },
      ],
    });
    expect(selector[1]?.values.map((value) => value.value)).toEqual(["Negro", "Blanco"]);
  });
  it("oculta valores que solo conducen a agotadas y nunca ofrece variantes ocultas", () => {
    const selector = buildVariantSelector(group, current, products);
    expect(JSON.stringify(selector)).not.toMatch(/Cuaderno|Azul|A3|Verde/);
  });
  it("la variante actual agotada siempre aparece y lleva su estado textual", () => {
    const sold = products[3]!;
    const selector = buildVariantSelector(group, sold, products);
    expect(selector[0]?.values.at(-1)).toEqual({
      value: "Cuaderno",
      slug: "sold",
      isCurrent: true,
      status: "sold_out",
    });
    expect(selector[1]?.values.at(-1)?.value).toBe("Azul");
  });
  it("desempata por posición y conserva la ficha actual para su propio valor", () => {
    const tied = [
      current,
      variant("later", "Oficio", "Negro", 4),
      variant("earlier", "Oficio", "Azul", 1),
    ];
    expect(buildVariantSelector(group, current, tied)[0]?.values[0]?.slug).toBe("earlier");
    expect(buildVariantSelector(group, current, tied)[0]?.values[1]?.slug).toBe("current");
  });
  it("no inventa selector para productos sin grupo, de otro grupo u ocultos", () => {
    expect(buildVariantSelector(group, aProduct(), products)).toEqual([]);
    expect(buildVariantSelector({ ...group, id: "otro" }, current, products)).toEqual([]);
    expect(buildVariantSelector(group, { ...current, status: "hidden" }, products)).toEqual([]);
  });
  it("conserva la actual aunque el repositorio no la incluya y resuelve posiciones empatadas por id", () => {
    const tied = [variant("z", "Oficio", "Negro", 0), variant("a", "Oficio", "Azul", 0)];
    const selector = buildVariantSelector(group, current, tied);
    expect(selector[0]?.values[0]?.slug).toBe("a");
    expect(selector[0]?.values.at(-1)).toMatchObject({
      value: "Carta",
      slug: "current",
      isCurrent: true,
    });
  });
  it("no muta los productos al ordenar ni elegir destinos", () => {
    const original = [...products];
    buildVariantSelector(group, current, Object.freeze(products));
    expect(products).toEqual(original);
  });
});

describe("representantes del catálogo", () => {
  it("elige menor posición tras filtrar y conserva productos sin grupo", () => {
    const later = variant("later", "Oficio", "Blanco", 3);
    const first = variant("first", "Carta", "Blanco", 0);
    const loose = aProduct({ id: productId("loose") });
    expect(collapseVariantGroups([later, loose, first])).toEqual([first, loose]);
    expect(collapseVariantGroups([later, loose])).toEqual([later, loose]);
    expect(collapseVariantGroups([variant("z", "Carta", "Azul", 0), first])[0]).toEqual(first);
  });
});
