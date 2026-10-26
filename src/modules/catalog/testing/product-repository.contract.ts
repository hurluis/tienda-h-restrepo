import { describe, expect, it } from "vitest";

import { calendarDate, cop } from "@/shared/kernel";

import type { ProductRepository } from "../application/ports";
import type { Product } from "../domain";

import { aProduct, productId, reference, slug } from "./product-builder";

/**
 * Contrato que debe cumplir cualquier implementación de `ProductRepository` (memoria, base de datos)
 * y los dobles de prueba. Usa un producto con todos los campos llenos para detectar adaptadores que
 * pierdan datos o corran fechas (por ejemplo, leer una columna DATE como instante en UTC-5).
 */
export function describeProductRepositoryContract(
  name: string,
  createRepository: (
    products: readonly Product[],
  ) => ProductRepository | Promise<ProductRepository>,
) {
  // Cada producto con su propia referencia y slug: en la base de datos son únicos.
  const complete = aProduct({
    id: productId("completo"),
    reference: reference("MF-4501-CN"),
    slug: slug("producto-completo"),
    condition: "like_new",
    conditionNotes: "Contador: 38.200 páginas.",
    modelKey: null,
    promotion: {
      price: cop(14_000_000),
      startsOn: calendarDate("2026-10-01"),
      endsOn: calendarDate("2026-10-31"),
    },
    featured: { since: calendarDate("2026-10-02"), until: calendarDate("2026-10-30") },
    financing: { accepted: true, note: "Hasta 12 cuotas." },
    images: [
      { src: "/1.webp", alt: "Frente" },
      { src: "/2.webp", alt: "Lado" },
      { src: "/3.webp", alt: "Atrás" },
    ],
    specifications: [
      { label: "Velocidad", value: "45 ppm" },
      { label: "Bandejas", value: "2" },
    ],
  });
  // YouTube primero y archivo después: ordenar por tipo o por texto los dejaría al revés.
  const withVideos = aProduct({
    id: productId("con-videos"),
    reference: reference("VID-001"),
    slug: slug("producto-con-videos"),
    videos: [
      { kind: "youtube", source: "dQw4w9WgXcQ", title: "Funcionando" },
      {
        kind: "file",
        source: "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/videos/demo.mp4",
        title: "Cambio de tóner",
      },
    ],
  });
  const hidden = aProduct({
    id: productId("oculto"),
    reference: reference("HID-1"),
    slug: slug("producto-oculto"),
    status: "hidden",
  });

  describe(`Contrato ProductRepository: ${name}`, () => {
    it("findAll devuelve todos, también los ocultos", async () => {
      const repository = await createRepository([complete, hidden]);
      expect((await repository.findAll()).map((product) => product.id).sort()).toEqual([
        "completo",
        "oculto",
      ]);
    });

    it("conserva oferta, destacado, financiamiento, imágenes y especificaciones en orden", async () => {
      const repository = await createRepository([complete]);
      expect(await repository.findBySlug(complete.slug)).toEqual(complete);
      expect(await repository.findByIds([complete.id])).toEqual([complete]);
    });

    it("conserva los videos de YouTube y de archivo en el orden dado (C3, A1)", async () => {
      const repository = await createRepository([withVideos, complete]);
      expect(await repository.findBySlug(withVideos.slug)).toEqual(withVideos);
      expect((await repository.findByIds([withVideos.id]))[0]?.videos).toEqual(withVideos.videos);
      expect((await repository.findBySlug(complete.slug))?.videos).toEqual([]);
    });

    it("findBySlug devuelve null si no existe", async () => {
      const repository = await createRepository([complete]);
      expect(await repository.findBySlug(slug("no-existe"))).toBeNull();
    });

    it("findByIds devuelve también ocultos: decidir qué es público es del caso de uso", async () => {
      const repository = await createRepository([hidden]);
      expect((await repository.findByIds([hidden.id])).map((product) => product.id)).toEqual([
        "oculto",
      ]);
    });

    it("findByIds ignora inexistentes y repetidos, y sin ids devuelve una lista vacía", async () => {
      const repository = await createRepository([complete, hidden]);
      const found = await repository.findByIds([complete.id, complete.id, productId("zzz")]);
      expect(found.map((product) => product.id)).toEqual(["completo"]);
      expect(await repository.findByIds([])).toEqual([]);
    });
  });
}
