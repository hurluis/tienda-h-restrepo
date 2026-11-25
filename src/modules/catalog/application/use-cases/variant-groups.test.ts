import { describe, expect, it } from "vitest";
import { calendarDate, cop, err, ok } from "@/shared/kernel";
import { fixedClock } from "@/shared/testing/fixed-clock";
import type { Product, VariantGroup } from "../../domain";
import { aCategory, aProduct, productId, slug } from "../../testing/product-builder";
import { categoriesFake } from "../../testing/in-memory-ports";
import type { VariantGroupEditor } from "../ports";
import { makeAssignProductVariant } from "./assign-product-variant";
import { makeDeleteVariantGroup } from "./delete-variant-group";
import { makeDuplicateProductVariant } from "./duplicate-product-variant";
import { makeListVariantGroups } from "./list-variant-groups";
import { makeSaveVariantGroup } from "./save-variant-group";
import type { VariantDependencies } from "./variant-dependencies";

const group: VariantGroup = {
  id: "g",
  name: "Resma",
  dimensions: ["Tamaño"],
  createdOn: calendarDate("2026-10-01"),
};
const member = (id: string, value: string, position = 0) =>
  aProduct({ id: productId(id), variant: { groupId: "g", options: { Tamaño: value }, position } });
const first = member("first", "Carta");
function setup(
  initial: readonly Product[] = [first, aProduct({ id: productId("loose") })],
  initialGroups = [group],
) {
  let all = [...initial];
  let groups = [...initialGroups];
  const saves: { group: VariantGroup; products: readonly Product[] }[] = [];
  const variantEditor: VariantGroupEditor = {
    save: async (savedGroup, products) => {
      saves.push({ group: savedGroup, products });
      groups = [...groups.filter((item) => item.id !== savedGroup.id), savedGroup];
      const byId = new Map(
        all.map((product) => [
          product.id,
          product.variant?.groupId === savedGroup.id ? { ...product, variant: null } : product,
        ]),
      );
      for (const product of products) byId.set(product.id, product);
      all = [...byId.values()];
      return ok(undefined);
    },
    remove: async (id) => {
      groups = groups.filter((item) => item.id !== id);
      all = all.map((product) =>
        product.variant?.groupId === id ? { ...product, variant: null } : product,
      );
      return ok(undefined);
    },
  };
  const deps: VariantDependencies = {
    products: { findAll: async () => all, findBySlug: async () => null, findByIds: async () => [] },
    categories: categoriesFake([aCategory()]),
    variantGroups: { findAll: async () => groups },
    variantEditor,
    clock: fixedClock("2026-11-13T12:00:00Z"),
    newProductId: () => "copy",
  };
  return { deps, saves, all: () => all, groups: () => groups };
}

describe("guardar y administrar grupos desde el panel", () => {
  it("crea un grupo vacío con fecha del reloj y nombre normalizado", async () => {
    const { deps, saves } = setup();
    expect(
      await makeSaveVariantGroup(deps)({ name: " Papel ", dimensions: [" Tamaño "], variants: [] }),
    ).toEqual({ ok: true, value: { id: "copy" } });
    expect(saves[0]).toEqual({
      group: { id: "copy", name: "Papel", dimensions: ["Tamaño"], createdOn: "2026-11-13" },
      products: [],
    });
  });
  it("renombra, cambia dimensiones, ordena y quita miembros en una sola escritura", async () => {
    const second = member("second", "Oficio", 1);
    const { deps, all, saves } = setup([first, second]);
    expect(
      (
        await makeSaveVariantGroup(deps)({
          id: "g",
          name: "Nuevo",
          dimensions: ["Color"],
          variants: [{ productId: "second", options: { Color: "Blanco" } }],
        })
      ).ok,
    ).toBe(true);
    expect(saves).toHaveLength(1);
    expect(saves[0]?.group.createdOn).toBe(group.createdOn);
    expect(all().find((product) => product.id === "first")?.variant).toBeNull();
    expect(all().find((product) => product.id === "second")?.variant).toEqual({
      groupId: "g",
      options: { Color: "Blanco" },
      position: 0,
    });
  });
  it("rechaza grupos inexistentes, datos inválidos, miembros ausentes y productos ya agrupados", async () => {
    const { deps, saves } = setup([
      first,
      {
        ...first,
        id: productId("other"),
        variant: { groupId: "other", options: { Tamaño: "A3" }, position: 0 },
      },
    ]);
    const save = makeSaveVariantGroup(deps);
    const base = { id: "g", name: "Grupo", dimensions: ["Tamaño"], variants: [] };
    expect(await save({ ...base, id: "missing" })).toMatchObject({
      error: { code: "variant.group_not_found" },
    });
    expect(await save({ ...base, dimensions: [] })).toMatchObject({
      error: { code: "variant.invalid_dimensions" },
    });
    expect(
      await save({ ...base, variants: [{ productId: "missing", options: {} }] }),
    ).toMatchObject({ error: { code: "variant.product_not_found" } });
    expect(await save({ ...base, variants: [{ productId: "other", options: {} }] })).toMatchObject({
      error: { code: "variant.already_grouped" },
    });
    expect(await save({ ...base, variants: [{ productId: "first", options: {} }] })).toMatchObject({
      error: { code: "variant.invalid_options" },
    });
    expect(
      await save({
        ...base,
        variants: [
          { productId: "first", options: { Tamaño: "Carta" } },
          { productId: "first", options: { Tamaño: "Carta" } },
        ],
      }),
    ).toMatchObject({ error: { code: "variant.duplicate_options" } });
    expect(saves).toHaveLength(0);
  });
  it("lista grupos con sus variantes ordenadas y conserva los ocultos en el panel", async () => {
    const hidden = { ...member("hidden", "Oficio", 1), status: "hidden" as const };
    const { deps } = setup([hidden, first]);
    const listed = await makeListVariantGroups(deps)();
    expect(listed[0]?.products.map((product) => product.id)).toEqual(["first", "hidden"]);
    expect(listed[0]?.products[1]).toMatchObject({
      status: "hidden",
      options: { Tamaño: "Oficio" },
      position: 1,
    });
  });
  it("desempata posiciones antiguas por identificador sin depender del orden del repositorio", async () => {
    const { deps } = setup([member("z", "A3", 0), member("a", "Carta", 0)]);
    expect((await makeListVariantGroups(deps)())[0]?.products.map((product) => product.id)).toEqual(
      ["a", "z"],
    );
  });
  it("borra un grupo sin borrar ninguno de sus productos", async () => {
    const { deps, all, groups } = setup();
    expect((await makeDeleteVariantGroup(deps)("g")).ok).toBe(true);
    expect(groups()).toEqual([]);
    expect(all()).toHaveLength(2);
    expect(all()[0]?.variant).toBeNull();
  });
  it("propaga el rechazo de la sesión sin informar un guardado exitoso", async () => {
    const { deps } = setup();
    const variantEditor: VariantGroupEditor = {
      save: async () => err({ code: "catalog_write.unauthorized" }),
      remove: async () => err({ code: "catalog_write.unauthorized" }),
    };
    const denied = { ...deps, variantEditor };
    const expected = { ok: false, error: { code: "catalog_write.unauthorized" } };
    expect(
      await makeSaveVariantGroup(denied)({ name: "Grupo", dimensions: ["Tamaño"], variants: [] }),
    ).toEqual(expected);
    expect(await makeDeleteVariantGroup(denied)("g")).toEqual(expected);
    expect(
      await makeAssignProductVariant(denied)({
        productId: "loose",
        groupId: "g",
        options: { Tamaño: "Oficio" },
      }),
    ).toEqual(expected);
    expect(
      await makeDuplicateProductVariant(denied)({
        productId: "first",
        options: { Tamaño: "Oficio" },
      }),
    ).toEqual(expected);
  });
});

describe("asignar variantes desde el editor", () => {
  it("une un producto con valores nuevos al final y permite editar sus valores", async () => {
    const { deps, all } = setup();
    const assign = makeAssignProductVariant(deps);
    expect(
      (await assign({ productId: "loose", groupId: "g", options: { Tamaño: " Oficio " } })).ok,
    ).toBe(true);
    expect(all()[1]?.variant).toEqual({ groupId: "g", options: { Tamaño: "Oficio" }, position: 1 });
    expect((await assign({ productId: "loose", groupId: "g", options: { Tamaño: "A3" } })).ok).toBe(
      true,
    );
    expect(all()[1]?.variant?.position).toBe(1);
  });
  it("desvincula un producto sin eliminarlo y tolera desvincular uno ya libre", async () => {
    const { deps, all, saves } = setup();
    const assign = makeAssignProductVariant(deps);
    expect((await assign({ productId: "loose", groupId: null, options: {} })).ok).toBe(true);
    expect(saves).toHaveLength(0);
    expect((await assign({ productId: "first", groupId: null, options: {} })).ok).toBe(true);
    expect(all()[0]?.variant).toBeNull();
  });
  it("no permite combinación repetida, grupo inexistente ni pertenecer a dos grupos", async () => {
    const { deps } = setup(undefined, [group, { ...group, id: "other" }]);
    const assign = makeAssignProductVariant(deps);
    expect(await assign({ productId: "missing", groupId: "g", options: {} })).toMatchObject({
      error: { code: "variant.product_not_found" },
    });
    expect(await assign({ productId: "loose", groupId: "missing", options: {} })).toMatchObject({
      error: { code: "variant.group_not_found" },
    });
    expect(await assign({ productId: "loose", groupId: "g", options: {} })).toMatchObject({
      error: { code: "variant.invalid_options" },
    });
    expect(
      await assign({ productId: "loose", groupId: "g", options: { Tamaño: "Carta" } }),
    ).toMatchObject({ error: { code: "variant.duplicate_options" } });
    expect(
      await assign({ productId: "first", groupId: "other", options: { Tamaño: "Carta" } }),
    ).toMatchObject({ error: { code: "variant.already_grouped" } });
  });
});

describe("crear otra variante", () => {
  it("copia todo el artículo con identidad nueva y sin oferta ni destacado", async () => {
    const source = {
      ...first,
      updatedOn: calendarDate("2026-11-01"),
      images: [
        { src: "/fotos/front.webp", alt: "Frente del equipo" },
        { src: "/fotos/back.webp", alt: "Parte posterior del equipo" },
      ],
      videos: [
        { kind: "youtube" as const, source: "dQw4w9WgXcQ", title: "Equipo funcionando" },
        { kind: "vimeo" as const, source: "123456789", title: "Prueba de impresión" },
      ],
      description: "Equipo para centros de copiado con accesorios incluidos.",
      highlights: ["Dúplex automático", "Bandeja adicional"],
      specifications: [
        { label: "Velocidad", value: "45 ppm" },
        { label: "Bandejas", value: "3" },
      ],
      condition: "like_new" as const,
      conditionNotes: "Contador de 35.000 páginas; rodillos reemplazados.",
      financing: { accepted: true, note: "Financiación hasta seis meses, previa aprobación." },
      promotion: { price: cop(14_000_000), startsOn: null, endsOn: calendarDate("2026-12-31") },
      featured: { since: calendarDate("2026-11-01"), until: null },
      status: "sold_out" as const,
    };
    const { deps, all, saves } = setup([source]);
    expect(
      await makeDuplicateProductVariant(deps)({
        productId: "first",
        options: { Tamaño: "Oficio" },
      }),
    ).toEqual({ ok: true, value: { id: "copy" } });
    const copy = all().find((product) => product.id === "copy")!;
    expect(copy).toEqual({
      ...source,
      id: "copy",
      reference: "MUL-001",
      slug: "resma-oficio-mul-001",
      images: source.images.map((image) => ({ ...image, alt: "" })),
      promotion: null,
      featured: null,
      status: "available",
      createdOn: "2026-11-13",
      updatedOn: "2026-11-13",
      variant: { groupId: "g", options: { Tamaño: "Oficio" }, position: 1 },
    });
    expect(saves).toHaveLength(1);
  });
  it("usa el grupo y las opciones nuevas en su orden, sin heredar el tamaño ni las descripciones", async () => {
    const source = {
      ...first,
      name: "Opalina Carta x50",
      slug: slug("opalina-carta-x50"),
      variant: { groupId: "g", options: { Tamaño: "Carta", Presentación: "x50" }, position: 0 },
      images: [{ src: "/fotos/opalina.webp", alt: "Opalina Carta x50, foto 1" }],
    };
    const { deps, all } = setup(
      [source],
      [{ ...group, name: "Opalina MUL", dimensions: ["Tamaño", "Presentación"] }],
    );
    expect(
      (
        await makeDuplicateProductVariant(deps)({
          productId: "first",
          options: { Presentación: "x100", Tamaño: "Oficio" },
        })
      ).ok,
    ).toBe(true);
    expect(all().find((product) => product.id === "copy")).toMatchObject({
      slug: "opalina-mul-oficio-x100-001",
      images: [{ src: "/fotos/opalina.webp", alt: "" }],
    });
    expect(all().find((product) => product.id === "first")).toEqual(source);
  });
  it("resuelve los choques de slug sin cambiar el enlace anterior", async () => {
    const existing = aProduct({ id: productId("existing"), slug: slug("resma-oficio-mul-001") });
    const { deps, all } = setup([first, existing]);
    await makeDuplicateProductVariant(deps)({ productId: "first", options: { Tamaño: "Oficio" } });
    expect(all().find((product) => product.id === "copy")?.slug).toBe("resma-oficio-mul-001-2");
    expect(all().find((product) => product.id === "existing")?.slug).toBe(existing.slug);
  });
  it("no duplica sin producto, sin grupo, con opciones inválidas o repetidas", async () => {
    const { deps, saves } = setup();
    const duplicate = makeDuplicateProductVariant(deps);
    expect(await duplicate({ productId: "missing", options: {} })).toMatchObject({
      error: { code: "variant.product_not_found" },
    });
    expect(await duplicate({ productId: "loose", options: {} })).toMatchObject({
      error: { code: "variant.group_not_found" },
    });
    expect(await duplicate({ productId: "first", options: {} })).toMatchObject({
      error: { code: "variant.invalid_options" },
    });
    expect(await duplicate({ productId: "first", options: { Tamaño: "Carta" } })).toMatchObject({
      error: { code: "variant.duplicate_options" },
    });
    expect(saves).toHaveLength(0);
  });
  it("falla ante un generador de identidad vacío y usa la categoría interna si desapareció", async () => {
    const { deps } = setup();
    await expect(
      makeDuplicateProductVariant({ ...deps, newProductId: () => "" })({
        productId: "first",
        options: { Tamaño: "Oficio" },
      }),
    ).rejects.toThrow("generador");
    expect(
      (
        await makeDuplicateProductVariant({ ...deps, categories: categoriesFake([]) })({
          productId: "first",
          options: { Tamaño: "Oficio" },
        })
      ).ok,
    ).toBe(true);
  });
});
