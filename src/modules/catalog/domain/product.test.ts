import { describe, expect, it } from "vitest";

import { calendarDate, cop } from "@/shared/kernel";

import { aProduct } from "../testing/product-builder";

import {
  createProduct,
  isAvailable,
  isFeaturedOn,
  isPubliclyVisible,
  isUniquePiece,
  maxOrderQuantity,
} from "./product";
import { PRODUCT_MAX_VIDEOS, type ProductVideo, VIDEO_TITLE_MAX_LENGTH } from "./product-video";

const today = calendarDate("2026-10-16");
const STORAGE = "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public";
const video: ProductVideo = { kind: "youtube", source: "dQw4w9WgXcQ", title: "Funcionando" };

describe("createProduct", () => {
  it("acepta un producto válido y recorta el nombre", () => {
    const result = createProduct(aProduct({ name: "  Impresora láser  " }));
    expect(result.ok && result.value.name).toBe("Impresora láser");
  });

  it("el nombre admite de 3 a 120 caracteres (A2)", () => {
    expect(createProduct(aProduct({ name: "abc" })).ok).toBe(true);
    expect(createProduct(aProduct({ name: "a".repeat(120) })).ok).toBe(true);
    expect(createProduct(aProduct({ name: "a".repeat(121) })).ok).toBe(false);
  });

  it("exige nombre, precio y foto (requisito A2)", () => {
    const result = createProduct(aProduct({ name: "ab", price: cop(0), images: [] }));
    expect(result).toEqual({
      ok: false,
      error: {
        code: "product.invalid",
        issues: [
          { field: "name", code: "product.name_length" },
          { field: "price", code: "product.price_required" },
          { field: "images", code: "product.image_required" },
        ],
      },
    });
  });

  it("acepta hasta 6 videos de YouTube, Vimeo o archivo y conserva su orden (C3, A1)", () => {
    const videos: ProductVideo[] = [
      { kind: "youtube", source: "dQw4w9WgXcQ", title: "Funcionando" },
      { kind: "vimeo", source: "76979871", title: "Cambio de tóner" },
      { kind: "file", source: `${STORAGE}/demo.mp4`, title: "Detalle" },
      ...Array.from({ length: PRODUCT_MAX_VIDEOS - 3 }, () => video),
    ];
    const result = createProduct(aProduct({ videos }));
    expect(result.ok && result.value.videos).toEqual(videos);
    expect(videos).toHaveLength(6);
  });

  it("un producto sin videos es válido (los videos son opcionales)", () => {
    expect(createProduct(aProduct({ videos: [] })).ok).toBe(true);
  });

  it("rechaza más de 6 videos con product.too_many_videos (C3, A1)", () => {
    const result = createProduct(
      aProduct({ videos: Array.from({ length: PRODUCT_MAX_VIDEOS + 1 }, () => video) }),
    );
    expect(!result.ok && result.error.issues).toEqual([
      { field: "videos", code: "product.too_many_videos" },
    ]);
  });

  it.each([
    ["un id de YouTube de 10 caracteres", { kind: "youtube", source: "dQw4w9WgXc", title: "t" }],
    ["un id de Vimeo con letras", { kind: "vimeo", source: "12345a", title: "t" }],
    ["un archivo con http", { kind: "file", source: "http://x.com/a.mp4", title: "t" }],
    ["un archivo sin extensión de video", { kind: "file", source: `${STORAGE}/a`, title: "t" }],
    ["un archivo con consulta", { kind: "file", source: `${STORAGE}/a.mp4?x=1`, title: "t" }],
    ["un título vacío", { kind: "youtube", source: "dQw4w9WgXcQ", title: "" }],
    ["un título de solo espacios", { kind: "youtube", source: "dQw4w9WgXcQ", title: "   " }],
    [
      "un título de 121 caracteres",
      { kind: "youtube", source: "dQw4w9WgXcQ", title: "a".repeat(121) },
    ],
  ] satisfies [string, ProductVideo][])(
    "rechaza %s con product.video_invalid (C3, A1)",
    (_name, invalid) => {
      const result = createProduct(aProduct({ videos: [video, invalid] }));
      expect(!result.ok && result.error.issues).toEqual([
        { field: "videos", code: "product.video_invalid" },
      ]);
    },
  );

  it("el título de un video admite hasta 120 caracteres", () => {
    const longest: ProductVideo = { ...video, title: "a".repeat(VIDEO_TITLE_MAX_LENGTH) };
    expect(createProduct(aProduct({ videos: [longest] })).ok).toBe(true);
  });

  it("varios videos inválidos dan un solo aviso; demasiados e inválidos dan los dos", () => {
    const invalid: ProductVideo = { kind: "vimeo", source: "x", title: "" };
    const two = createProduct(aProduct({ videos: [invalid, invalid] }));
    expect(!two.ok && two.error.issues).toEqual([
      { field: "videos", code: "product.video_invalid" },
    ]);
    const many = createProduct(
      aProduct({ videos: Array.from({ length: PRODUCT_MAX_VIDEOS + 1 }, () => invalid) }),
    );
    expect(!many.ok && many.error.issues).toEqual([
      { field: "videos", code: "product.too_many_videos" },
      { field: "videos", code: "product.video_invalid" },
    ]);
  });

  it("detecta datos incompletos en fotos, especificaciones y destacados", () => {
    const result = createProduct(
      aProduct({
        images: [{ src: " ", alt: "" }],
        specifications: [{ label: "Velocidad", value: "" }],
        highlights: [""],
      }),
    );
    expect(!result.ok && result.error.issues.map((issue) => issue.code)).toEqual([
      "product.image_src_empty",
      "product.specification_incomplete",
      "product.highlight_empty",
    ]);
  });

  it.each([
    [{ price: cop(0), startsOn: null, endsOn: today }, "promotion.invalid_price"],
    [{ price: cop(1), startsOn: null, endsOn: today }, "promotion.discount_too_large"],
    [
      { price: cop(10_000_000), startsOn: calendarDate("2026-12-01"), endsOn: today },
      "promotion.invalid_period",
    ],
  ])("valida todas las invariantes de la oferta guardada: %o", (promotion, code) => {
    const result = createProduct(aProduct({ promotion }));
    expect(!result.ok && result.error.issues).toEqual([{ field: "promotion", code }]);
  });

  it("rechaza un destacado que termina antes de empezar", () => {
    const featured = { since: calendarDate("2026-10-20"), until: calendarDate("2026-10-10") };
    const result = createProduct(aProduct({ featured }));
    expect(!result.ok && result.error.issues).toEqual([
      { field: "featured", code: "product.featured_invalid_period" },
    ]);
  });

  it("si el precio normal baja por debajo de la oferta, el cambio se rechaza con un motivo claro", () => {
    const promotion = { price: cop(10_000_000), startsOn: null, endsOn: today };
    const result = createProduct(aProduct({ price: cop(9_000_000), promotion }));
    expect(!result.ok && result.error.issues).toEqual([
      { field: "promotion", code: "promotion.not_a_discount" },
    ]);
  });

  it("no permite una oferta igual o mayor al precio normal", () => {
    const promotion = { price: cop(15_900_000), startsOn: null, endsOn: today };
    const result = createProduct(aProduct({ promotion }));
    expect(!result.ok && result.error.issues).toEqual([
      { field: "promotion", code: "promotion.not_a_discount" },
    ]);
  });
});

describe("reglas del producto", () => {
  it("oculto no se ve; agotado se ve pero no se puede pedir", () => {
    expect(isPubliclyVisible(aProduct({ status: "hidden" }))).toBe(false);
    expect(isPubliclyVisible(aProduct({ status: "sold_out" }))).toBe(true);
    expect(isAvailable(aProduct({ status: "sold_out" }))).toBe(false);
  });

  it("reacondicionada e importada de segunda son piezas únicas (requisito C15)", () => {
    expect(isUniquePiece(aProduct({ condition: "new" }))).toBe(false);
    expect(maxOrderQuantity(aProduct({ condition: "new" }))).toBe(99);
    expect(maxOrderQuantity(aProduct({ condition: "like_new" }))).toBe(1);
    expect(maxOrderQuantity(aProduct({ condition: "used" }))).toBe(1);
  });

  it("el destacado se muestra hasta su fecha de fin, incluida", () => {
    const featured = aProduct({
      featured: { since: calendarDate("2026-10-10"), until: calendarDate("2026-10-16") },
    });
    expect(isFeaturedOn(featured, today)).toBe(true);
    expect(isFeaturedOn(featured, calendarDate("2026-10-17"))).toBe(false);
    expect(
      isFeaturedOn(
        aProduct({ featured: { since: calendarDate("2026-10-10"), until: null } }),
        today,
      ),
    ).toBe(true);
    expect(isFeaturedOn(aProduct(), today)).toBe(false);
  });

  it("el destacado no se muestra antes de su fecha de inicio", () => {
    const scheduled = aProduct({ featured: { since: calendarDate("2026-10-20"), until: null } });
    expect(isFeaturedOn(scheduled, today)).toBe(false);
    expect(isFeaturedOn(scheduled, calendarDate("2026-10-20"))).toBe(true);
  });

  it("un destacado agotado u oculto deja de mostrarse (sección 2.4)", () => {
    expect(
      isFeaturedOn(
        aProduct({
          featured: { since: calendarDate("2026-10-10"), until: null },
          status: "sold_out",
        }),
        today,
      ),
    ).toBe(false);
    expect(
      isFeaturedOn(
        aProduct({
          featured: { since: calendarDate("2026-10-10"), until: null },
          status: "hidden",
        }),
        today,
      ),
    ).toBe(false);
  });
});
