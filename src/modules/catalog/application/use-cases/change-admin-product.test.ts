import { describe, expect, it } from "vitest";

import { VIDEO_FILE_URL_PREFIXES } from "@/shared/config/video-hosts";
import { fixedClock } from "@/shared/testing/fixed-clock";

import {
  categories,
  mfLikeNew,
  mfNew,
  mfUsedSoldOut,
  products,
  TODAY_INSTANT,
  tonerOnSale,
} from "../../testing/catalog-fixture";
import {
  categoriesFake,
  rejectingEditor,
  writableCatalogFake,
} from "../../testing/in-memory-ports";
import type { AdminProductChange, AdminProductDetailsInput } from "../admin-input";

import { makeChangeAdminProduct } from "./change-admin-product";

function setup() {
  const catalog = writableCatalogFake(products);
  const change = makeChangeAdminProduct({
    products: catalog.products,
    categories: categoriesFake(categories),
    clock: fixedClock(TODAY_INSTANT),
    editor: catalog.editor,
    videoFileUrlPrefixes: VIDEO_FILE_URL_PREFIXES,
  });
  return { catalog, change };
}

async function changed(id: string, change: AdminProductChange) {
  const { change: run } = setup();
  const result = await run(id, change);
  if (!result.ok)
    throw new Error(`Se esperaba un cambio guardado: ${JSON.stringify(result.error)}`);
  return result.value;
}

async function rejected(id: string, change: AdminProductChange) {
  const { catalog, change: run } = setup();
  const result = await run(id, change);
  expect(catalog.saves).toEqual([]);
  return result.ok ? null : result.error;
}

describe("changeAdminProduct", () => {
  it("cambia el precio y devuelve el producto como queda (A1, A7)", async () => {
    const { catalog, change } = setup();
    const result = await change(mfNew.id, { kind: "price", price: 14_900_000 });
    expect(result.ok && [result.value.price, result.value.currentPrice]).toEqual([
      14_900_000, 14_900_000,
    ]);
    expect(catalog.saves).toHaveLength(1);
    expect((await catalog.products.findByIds([mfNew.id]))[0]?.price).toBe(14_900_000);
  });

  it("bajar el precio por debajo de la oferta se rechaza con el motivo (ADR-0014 punto 2)", async () => {
    expect(await rejected(tonerOnSale.id, { kind: "price", price: 200_000 })).toEqual({
      code: "product.invalid",
      issues: [{ field: "promotion", code: "promotion.not_a_discount" }],
    });
  });

  it("puede bajar el precio y quitar la oferta en el mismo guardado", async () => {
    const product = await changed(tonerOnSale.id, {
      kind: "price",
      price: 200_000,
      removePromotion: true,
    });
    expect([product.price, product.promotion]).toEqual([200_000, null]);
  });

  it("oculta, agota y vuelve a habilitar (A3, A4)", async () => {
    expect((await changed(mfNew.id, { kind: "status", status: "hidden" })).status).toBe("hidden");
    expect((await changed(mfNew.id, { kind: "status", status: "sold_out" })).status).toBe(
      "sold_out",
    );
    expect((await changed(mfUsedSoldOut.id, { kind: "status", status: "available" })).status).toBe(
      "available",
    );
  });

  it("cambia la condición y el estado del equipo (A6)", async () => {
    const product = await changed(mfNew.id, {
      kind: "condition",
      condition: "used",
      conditionNotes: "Contador: 90.000 páginas.",
    });
    expect([product.condition, product.conditionNotes]).toEqual([
      "used",
      "Contador: 90.000 páginas.",
    ]);
  });

  it("destaca desde hoy con fecha de fin opcional y quita el destacado (A9)", async () => {
    expect((await changed(mfNew.id, { kind: "feature", until: "2026-10-30" })).featured).toEqual({
      since: "2026-10-16",
      until: "2026-10-30",
      ended: false,
      onHome: true,
    });
    expect((await changed(mfNew.id, { kind: "feature", until: " " })).featured?.until).toBeNull();
    expect((await changed(mfNew.id, { kind: "unfeature" })).featured).toBeNull();
  });

  it("no destaca un producto agotado ni con una fecha inválida", async () => {
    expect(await rejected(mfUsedSoldOut.id, { kind: "feature", until: null })).toEqual({
      code: "featured.not_available",
    });
    expect(await rejected(mfNew.id, { kind: "feature", until: "2026-02-30" })).toEqual({
      code: "admin_product.invalid_date",
      field: "until",
    });
  });

  it("pone una oferta por porcentaje o precio final, con fechas (A10)", async () => {
    const percent = await changed(mfNew.id, {
      kind: "promotion",
      discount: { kind: "percentage", percent: 10 },
      period: { startsOn: null, endsOn: "2026-10-31" },
    });
    expect(percent.promotion).toEqual({
      price: 14_310_000,
      startsOn: null,
      endsOn: "2026-10-31",
      status: "active",
      discountPercent: 10,
    });
    expect(percent.currentPrice).toBe(14_310_000);
    const scheduled = await changed(mfNew.id, {
      kind: "promotion",
      discount: { kind: "final_price", price: 15_000_000 },
      period: { startsOn: "2026-10-20", endsOn: "2026-10-31" },
    });
    expect(scheduled.promotion).toMatchObject({ price: 15_000_000, status: "scheduled" });
    expect(scheduled.currentPrice).toBe(15_900_000);
  });

  it("rechaza una oferta inválida o sin fecha de fin", async () => {
    expect(
      await rejected(mfNew.id, {
        kind: "promotion",
        discount: { kind: "percentage", percent: 95 },
        period: { startsOn: null, endsOn: "2026-10-31" },
      }),
    ).toEqual({ code: "promotion.invalid_percent", min: 1, max: 90 });
    expect(
      await rejected(mfNew.id, {
        kind: "promotion",
        discount: { kind: "percentage", percent: 10 },
        period: { startsOn: null, endsOn: "" },
      }),
    ).toEqual({ code: "admin_product.invalid_date", field: "endsOn" });
    expect(
      await rejected(mfNew.id, {
        kind: "promotion",
        discount: { kind: "percentage", percent: 10 },
        period: { startsOn: "mañana", endsOn: "2026-10-31" },
      }),
    ).toEqual({ code: "admin_product.invalid_date", field: "startsOn" });
  });

  it("quita la oferta en cualquier momento (A12)", async () => {
    expect((await changed(tonerOnSale.id, { kind: "remove_promotion" })).promotion).toBeNull();
  });

  it("marca financiamiento con su nota (A11)", async () => {
    const product = await changed(mfLikeNew.id, {
      kind: "financing",
      accepted: true,
      note: "Consulta por WhatsApp.",
    });
    expect(product.financing).toEqual({ accepted: true, note: "Consulta por WhatsApp." });
  });

  describe("detalles (A1)", () => {
    const details: AdminProductDetailsInput = {
      name: "Multifuncional láser 45 ppm",
      categoryId: "toneres-y-suministros",
      reference: " mf-4501-x ",
      description: "Para oficinas.",
      highlights: ["Dúplex"],
      specifications: [{ label: "Velocidad", value: "45 ppm" }],
      images: [
        { src: "/fotos/2.webp", alt: "" },
        { src: "/fotos/1.webp", alt: "Frente" },
      ],
      modelKey: "mf4501",
    };

    it("edita nombre, categoría, referencia, textos y fotos en orden, sin cambiar el slug", async () => {
      const product = await changed(mfNew.id, { kind: "details", details });
      expect(product).toMatchObject({
        slug: "mf-4501",
        name: "Multifuncional láser 45 ppm",
        category: { id: "toneres-y-suministros", name: "Tóneres y suministros" },
        reference: "MF-4501-X",
        description: "Para oficinas.",
        highlights: ["Dúplex"],
        images: [
          { src: "/fotos/2.webp", alt: "Multifuncional láser 45 ppm" },
          { src: "/fotos/1.webp", alt: "Frente" },
        ],
        image: { src: "/fotos/2.webp", alt: "Multifuncional láser 45 ppm" },
      });
    });

    it("conserva su propia referencia sin tomarla como repetida", async () => {
      const product = await changed(mfNew.id, {
        kind: "details",
        details: { ...details, reference: "MF-4501" },
      });
      expect(product.reference).toBe("MF-4501");
    });

    it("rechaza la referencia de otro producto, una inválida o una categoría inexistente", async () => {
      expect(
        await rejected(mfNew.id, { kind: "details", details: { ...details, reference: "TN-401" } }),
      ).toEqual({ code: "admin_product.reference_taken", reference: "TN-401" });
      expect(
        await rejected(mfNew.id, { kind: "details", details: { ...details, reference: "" } }),
      ).toEqual({ code: "reference.invalid", value: "" });
      expect(
        await rejected(mfNew.id, { kind: "details", details: { ...details, categoryId: "x" } }),
      ).toEqual({ code: "admin_product.category_not_found" });
    });

    it("sin fotos no se guarda", async () => {
      expect(
        await rejected(mfNew.id, { kind: "details", details: { ...details, images: [] } }),
      ).toEqual({
        code: "product.invalid",
        issues: [{ field: "images", code: "product.image_required" }],
      });
    });
  });

  describe("videos (C3, A1)", () => {
    const FILE =
      "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/videos/demo.mp4";
    const YOUTUBE = "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s";
    const VIMEO = "https://player.vimeo.com/video/76979871";

    it("guarda los videos en el orden dado y devuelve cada uno con su enlace", async () => {
      const { catalog, change } = setup();
      const result = await change(mfNew.id, {
        kind: "videos",
        videos: [
          { url: ` ${FILE} `, title: "  Funcionando " },
          { url: YOUTUBE, title: "Cambio de tóner" },
          { url: VIMEO, title: "" },
        ],
      });
      expect(result.ok && result.value.videos).toEqual([
        { kind: "file", source: FILE, title: "Funcionando", url: FILE },
        {
          kind: "youtube",
          source: "dQw4w9WgXcQ",
          title: "Cambio de tóner",
          url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        },
        {
          kind: "vimeo",
          source: "76979871",
          title: "Multifuncional láser B/N 45 ppm A3, video 3",
          url: "https://vimeo.com/76979871",
        },
      ]);
      expect(catalog.saves).toHaveLength(1);
      expect((await catalog.products.findByIds([mfNew.id]))[0]?.videos.map((v) => v.kind)).toEqual([
        "file",
        "youtube",
        "vimeo",
      ]);
    });

    it("reemplaza la lista completa: reordenar y quitar todos también se guarda", async () => {
      const { catalog, change } = setup();
      await change(mfNew.id, {
        kind: "videos",
        videos: [
          { url: FILE, title: "Uno" },
          { url: YOUTUBE, title: "Dos" },
        ],
      });
      await change(mfNew.id, {
        kind: "videos",
        videos: [
          { url: YOUTUBE, title: "Dos" },
          { url: FILE, title: "Uno" },
        ],
      });
      expect((await catalog.products.findByIds([mfNew.id]))[0]?.videos.map((v) => v.title)).toEqual(
        ["Dos", "Uno"],
      );
      const cleared = await change(mfNew.id, { kind: "videos", videos: [] });
      expect(cleared.ok && cleared.value.videos).toEqual([]);
      expect((await catalog.products.findByIds([mfNew.id]))[0]?.videos).toEqual([]);
    });

    it("un enlace inválido se informa con su posición (desde 0) y no se guarda nada", async () => {
      expect(
        await rejected(mfNew.id, {
          kind: "videos",
          videos: [
            { url: YOUTUBE, title: "Bueno" },
            { url: "http://www.youtube.com/watch?v=dQw4w9WgXcQ", title: "Sin https" },
            { url: "no es un enlace", title: "Otro malo" },
          ],
        }),
      ).toEqual({ code: "admin_product.invalid_video", index: 1, reason: "invalid_url" });
    });

    it("un archivo fuera del almacenamiento de la tienda no se admite, con su posición", async () => {
      expect(
        await rejected(mfNew.id, {
          kind: "videos",
          videos: [
            { url: YOUTUBE, title: "Bueno" },
            { url: VIMEO, title: "Bueno" },
            { url: "https://example.com/demo.mp4", title: "Ajeno" },
          ],
        }),
      ).toEqual({ code: "admin_product.invalid_video", index: 2, reason: "host_not_allowed" });
      expect(
        await rejected(mfNew.id, {
          kind: "videos",
          videos: [
            {
              url: "https://sehqyucqizmfbfkphgpy.supabase.co.evil.com/storage/v1/object/public/a.mp4",
              title: "Engañoso",
            },
          ],
        }),
      ).toEqual({ code: "admin_product.invalid_video", index: 0, reason: "host_not_allowed" });
    });

    it("si falla uno el producto conserva los videos que tenía", async () => {
      const { catalog, change } = setup();
      await change(mfNew.id, { kind: "videos", videos: [{ url: FILE, title: "Original" }] });
      const failed = await change(mfNew.id, {
        kind: "videos",
        videos: [
          { url: YOUTUBE, title: "Nuevo" },
          { url: "x", title: "Malo" },
        ],
      });
      expect(failed.ok).toBe(false);
      expect(catalog.saves).toHaveLength(1);
      expect((await catalog.products.findByIds([mfNew.id]))[0]?.videos).toEqual([
        { kind: "file", source: FILE, title: "Original" },
      ]);
    });

    it("rechaza más de 6 videos y un título de más de 120 caracteres", async () => {
      const video = { url: YOUTUBE, title: "Video" };
      expect(
        await rejected(mfNew.id, {
          kind: "videos",
          videos: Array.from({ length: 7 }, () => video),
        }),
      ).toEqual({
        code: "product.invalid",
        issues: [{ field: "videos", code: "product.too_many_videos" }],
      });
      expect(
        await rejected(mfNew.id, {
          kind: "videos",
          videos: [{ url: YOUTUBE, title: "a".repeat(121) }],
        }),
      ).toEqual({
        code: "product.invalid",
        issues: [{ field: "videos", code: "product.video_invalid" }],
      });
      const six = await changed(mfNew.id, {
        kind: "videos",
        videos: Array.from({ length: 6 }, () => video),
      });
      expect(six.videos).toHaveLength(6);
    });

    it("editar los detalles del producto no toca sus videos", async () => {
      const { catalog, change } = setup();
      await change(mfNew.id, { kind: "videos", videos: [{ url: YOUTUBE, title: "Demo" }] });
      const edited = await change(mfNew.id, {
        kind: "details",
        details: {
          name: "Multifuncional láser 45 ppm",
          categoryId: "multifuncionales",
          reference: "MF-4501",
          description: "",
          highlights: [],
          specifications: [],
          images: [{ src: "/fotos/1.webp", alt: "" }],
          modelKey: null,
        },
      });
      expect(edited.ok && edited.value.videos).toHaveLength(1);
      expect((await catalog.products.findByIds([mfNew.id]))[0]?.videos).toHaveLength(1);
    });

    it("si la base rechaza la sesión, no guarda y lo informa", async () => {
      const change = makeChangeAdminProduct({
        products: writableCatalogFake(products).products,
        categories: categoriesFake(categories),
        clock: fixedClock(TODAY_INSTANT),
        editor: rejectingEditor,
        videoFileUrlPrefixes: VIDEO_FILE_URL_PREFIXES,
      });
      expect(
        await change(mfNew.id, { kind: "videos", videos: [{ url: YOUTUBE, title: "Demo" }] }),
      ).toEqual({ ok: false, error: { code: "catalog_write.unauthorized" } });
    });
  });

  it.each(["no-existe", " "])("un producto inexistente (%j) no se cambia", async (id) => {
    expect(await rejected(id, { kind: "unfeature" })).toEqual({ code: "admin_product.not_found" });
  });

  it("si la base rechaza la sesión, lo informa", async () => {
    const change = makeChangeAdminProduct({
      products: writableCatalogFake(products).products,
      categories: categoriesFake(categories),
      clock: fixedClock(TODAY_INSTANT),
      editor: rejectingEditor,
      videoFileUrlPrefixes: VIDEO_FILE_URL_PREFIXES,
    });
    expect(await change(mfNew.id, { kind: "status", status: "hidden" })).toEqual({
      ok: false,
      error: { code: "catalog_write.unauthorized" },
    });
  });
});
