import { describe, expect, it } from "vitest";

import { calendarDate, cop } from "@/shared/kernel";

import type { ProductEditor, ProductRepository } from "../application/ports";
import type { Product } from "../domain";

import { aProduct, productId, reference, slug } from "./product-builder";

export interface WritableCatalog {
  readonly editor: ProductEditor;
  readonly products: ProductRepository;
}

/**
 * Contrato de `ProductEditor` (memoria, PostgreSQL y dobles): lo guardado se vuelve a leer igual por el
 * `ProductRepository` del mismo catálogo, con todos sus campos y las fotos en el orden dado.
 * `create` recibe los productos que ya existen; todos usan la categoría por defecto del constructor.
 */
export function describeProductEditorContract(
  name: string,
  create: (existing: readonly Product[]) => WritableCatalog | Promise<WritableCatalog>,
) {
  const existing = aProduct({
    id: productId("existente"),
    reference: reference("EXI-001"),
    slug: slug("producto-existente"),
  });
  const complete = aProduct({
    id: productId("nuevo-completo"),
    reference: reference("NUE-001"),
    slug: slug("producto-nuevo-completo"),
    condition: "used",
    conditionNotes: "Contador: 120.000 páginas.",
    status: "sold_out",
    modelKey: "mf4501",
    promotion: {
      price: cop(14_000_000),
      startsOn: calendarDate("2026-10-20"),
      endsOn: calendarDate("2026-11-15"),
    },
    featured: { since: calendarDate("2026-10-18"), until: null },
    financing: { accepted: true, note: "Hasta 12 cuotas." },
    highlights: ["45 ppm", "Dúplex"],
    specifications: [
      { label: "Velocidad", value: "45 ppm" },
      { label: "Bandejas", value: "2" },
    ],
    images: [
      { src: "/fotos/3.webp", alt: "Atrás" },
      { src: "/fotos/1.webp", alt: "Frente" },
    ],
    createdOn: calendarDate("2026-10-18"),
  });
  // YouTube primero y archivo después: ordenar por tipo o por texto los dejaría al revés.
  const videos: Product["videos"] = [
    { kind: "youtube", source: "dQw4w9WgXcQ", title: "Funcionando" },
    {
      kind: "file",
      source: "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/videos/demo.mp4",
      title: "Cambio de tóner",
    },
  ];

  describe(`Contrato ProductEditor: ${name}`, () => {
    it("guarda un producto nuevo con todos sus campos y las fotos en el orden dado", async () => {
      const catalog = await create([existing]);
      expect(await catalog.editor.save([complete])).toEqual({ ok: true, value: undefined });
      expect(await catalog.products.findBySlug(complete.slug)).toEqual(complete);
      expect((await catalog.products.findAll()).map((product) => product.id).sort()).toEqual([
        "existente",
        "nuevo-completo",
      ]);
    });

    it("actualiza uno existente y reemplaza sus fotos; vaciar campos opcionales también se guarda", async () => {
      const catalog = await create([complete]);
      const edited: Product = {
        ...complete,
        name: "Nombre corregido",
        status: "hidden",
        promotion: null,
        featured: null,
        modelKey: null,
        financing: { accepted: false, note: "" },
        highlights: [],
        specifications: [],
        images: [{ src: "/fotos/9.webp", alt: "Nueva" }],
      };
      expect((await catalog.editor.save([edited])).ok).toBe(true);
      expect(await catalog.products.findByIds([complete.id])).toEqual([edited]);
    });

    it("guarda los videos en el orden dado y al editarlos reemplaza la lista (C3, A1)", async () => {
      const catalog = await create([existing]);
      const withVideos: Product = { ...complete, videos };
      expect((await catalog.editor.save([withVideos])).ok).toBe(true);
      expect(await catalog.products.findBySlug(complete.slug)).toEqual(withVideos);

      const reordered: Product = { ...withVideos, videos: [...videos].reverse() };
      expect((await catalog.editor.save([reordered])).ok).toBe(true);
      expect((await catalog.products.findByIds([complete.id]))[0]?.videos).toEqual(
        [...videos].reverse(),
      );

      const removed: Product = { ...withVideos, videos: [] };
      expect((await catalog.editor.save([removed])).ok).toBe(true);
      expect((await catalog.products.findByIds([complete.id]))[0]?.videos).toEqual([]);
    });

    it("guarda varios productos en una sola llamada", async () => {
      const catalog = await create([existing, complete]);
      const batch = [
        { ...existing, price: cop(15_000_000) },
        { ...complete, price: cop(15_500_000) },
      ];
      expect((await catalog.editor.save(batch)).ok).toBe(true);
      const prices = (await catalog.products.findByIds([existing.id, complete.id]))
        .map((product) => [product.id, product.price])
        .sort();
      expect(prices).toEqual([
        ["existente", 15_000_000],
        ["nuevo-completo", 15_500_000],
      ]);
    });
  });
}
