import { describe, expect, it } from "vitest";

import { calendarDate } from "@/shared/kernel";

import type {
  ProductRepository,
  VariantGroupEditor,
  VariantGroupRepository,
} from "../application/ports";
import type { Product, VariantGroup } from "../domain";

import { aProduct, productId, reference, slug } from "./product-builder";

interface VariantCatalog {
  readonly products: ProductRepository;
  readonly variantGroups: VariantGroupRepository;
  readonly variantEditor: VariantGroupEditor;
}

export const aVariantGroup = (): VariantGroup => ({
  id: "grupo-prueba",
  name: "Resmas de prueba",
  dimensions: ["Tamaño"],
  createdOn: calendarDate("2026-11-13"),
});

export const aVariantMember = (id: string, value: string, position: number): Product =>
  aProduct({
    id: productId(id),
    slug: slug(id),
    reference: reference(id.toUpperCase()),
    variant: { groupId: "grupo-prueba", options: { Tamaño: value }, position },
  });

/** El grupo y sus miembros se reemplazan juntos sin borrar los productos separados del grupo. */
export function describeVariantGroupEditorContract(
  name: string,
  create: () => VariantCatalog | Promise<VariantCatalog>,
) {
  describe(`Contrato VariantGroupEditor: ${name}`, () => {
    it("guarda el grupo y sus variantes completas, con orden y valores propios", async () => {
      const store = await create();
      const group = aVariantGroup();
      const members = [aVariantMember("carta", "Carta", 1), aVariantMember("oficio", "Oficio", 0)];
      expect((await store.variantEditor.save(group, members)).ok).toBe(true);
      expect(await store.variantGroups.findAll()).toEqual([group]);
      expect(await store.products.findByIds(members.map((p) => p.id))).toEqual(members);
    });

    it("reemplaza dimensiones, valores y orden a la vez; conserva productos retirados", async () => {
      const store = await create();
      const first = aVariantMember("carta", "Carta", 0);
      const second = aVariantMember("oficio", "Oficio", 1);
      await store.variantEditor.save(aVariantGroup(), [first, second]);
      const group = { ...aVariantGroup(), name: "Nuevo nombre", dimensions: ["Color"] };
      const edited = {
        ...second,
        variant: { groupId: group.id, options: { Color: "Blanco" }, position: 0 },
      };
      expect((await store.variantEditor.save(group, [edited])).ok).toBe(true);
      expect(await store.variantGroups.findAll()).toEqual([group]);
      expect(await store.products.findByIds([first.id, second.id])).toEqual([
        { ...first, variant: null },
        edited,
      ]);
    });

    it("rechaza combinaciones repetidas sin cambiar el grupo ni sus miembros", async () => {
      const store = await create();
      const first = aVariantMember("carta", "Carta", 0);
      await store.variantEditor.save(aVariantGroup(), [first]);
      expect(
        await store.variantEditor.save(aVariantGroup(), [
          first,
          aVariantMember("otra", "Carta", 1),
        ]),
      ).toEqual({
        ok: false,
        error: { code: "variant.duplicate_options" },
      });
      expect(await store.products.findAll()).toEqual([first]);
    });

    it("rechaza dos variantes en la misma posición sin guardar cambios parciales", async () => {
      const store = await create();
      const first = aVariantMember("carta", "Carta", 0);
      await store.variantEditor.save(aVariantGroup(), [first]);
      expect(
        await store.variantEditor.save(aVariantGroup(), [
          first,
          aVariantMember("oficio", "Oficio", 0),
        ]),
      ).toEqual({
        ok: false,
        error: { code: "variant.invalid_order" },
      });
      expect(await store.products.findAll()).toEqual([first]);
    });

    it("rechaza mover una variante de otro grupo sin desvincularla primero", async () => {
      const store = await create();
      const first = aVariantMember("carta", "Carta", 0);
      await store.variantEditor.save(aVariantGroup(), [first]);
      const other = { ...aVariantGroup(), id: "otro-grupo" };
      expect(
        await store.variantEditor.save(other, [
          { ...first, variant: { ...first.variant!, groupId: other.id } },
        ]),
      ).toEqual({
        ok: false,
        error: { code: "variant.already_grouped" },
      });
      expect(await store.variantGroups.findAll()).toEqual([aVariantGroup()]);
      expect(await store.products.findAll()).toEqual([first]);
    });

    it("borrar un grupo solo desvincula las variantes y mantiene sus fichas", async () => {
      const store = await create();
      const product = aVariantMember("carta", "Carta", 0);
      await store.variantEditor.save(aVariantGroup(), [product]);
      expect((await store.variantEditor.remove(aVariantGroup().id)).ok).toBe(true);
      expect(await store.variantGroups.findAll()).toEqual([]);
      expect(await store.products.findAll()).toEqual([{ ...product, variant: null }]);
    });
  });
}
