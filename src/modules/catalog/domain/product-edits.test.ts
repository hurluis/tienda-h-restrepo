import { describe, expect, it } from "vitest";

import { calendarDate, cop } from "@/shared/kernel";

import { aProduct, categoryId, productId, reference, slug } from "../testing/product-builder";

import {
  applyPromotion,
  changeCondition,
  changeFinancing,
  changePrice,
  changeStatus,
  changeVideos,
  editProductDetails,
  featureProduct,
  newProduct,
  type ProductDetails,
  removePromotion,
  unfeatureProduct,
} from "./product-edits";
import type { ProductVideo } from "./product-video";

const today = calendarDate("2026-10-16");
const endsOn = calendarDate("2026-10-31");
const onSale = aProduct({
  price: cop(289_000),
  promotion: { price: cop(245_700), startsOn: null, endsOn },
});

const issues = (result: { ok: boolean; error?: unknown }) =>
  !result.ok &&
  typeof result.error === "object" &&
  result.error !== null &&
  "issues" in result.error
    ? result.error.issues
    : null;

describe("precio (A1, A7)", () => {
  it("cambia el precio normal", () => {
    const result = changePrice(aProduct(), 14_500_000, today);
    expect(result.ok && result.value.price).toBe(14_500_000);
  });

  it("bajar el precio por debajo de la oferta se rechaza con un motivo (ADR-0014 punto 2)", () => {
    expect(issues(changePrice(onSale, 240_000, today))).toEqual([
      { field: "promotion", code: "promotion.not_a_discount" },
    ]);
  });

  it("una oferta ya vencida no bloquea el cambio: se descarta", () => {
    const result = changePrice(onSale, 240_000, calendarDate("2026-11-01"));
    expect(result.ok && result.value.price).toBe(240_000);
    expect(result.ok && result.value.promotion).toBeNull();
  });

  it("una oferta que vence hoy sigue vigente y sigue protegiendo el precio", () => {
    expect(issues(changePrice(onSale, 240_000, endsOn))).toEqual([
      { field: "promotion", code: "promotion.not_a_discount" },
    ]);
  });

  it.each([0, -5, 10.5, Number.NaN])("el precio %s se reporta como precio faltante", (price) => {
    expect(issues(changePrice(aProduct(), price, today))).toEqual([
      { field: "price", code: "product.price_required" },
    ]);
  });
});

describe("estado y condición (A3, A4, A6)", () => {
  it.each(["available", "sold_out", "hidden"] as const)("pasa a %s", (status) => {
    const result = changeStatus(aProduct(), status);
    expect(result.ok && result.value.status).toBe(status);
  });

  it("guarda la condición y el estado del equipo de una reacondicionada o importada de segunda (A6)", () => {
    const result = changeCondition(aProduct(), "like_new", "  Contador: 38.200 páginas. ");
    expect(result.ok && [result.value.condition, result.value.conditionNotes]).toEqual([
      "like_new",
      "Contador: 38.200 páginas.",
    ]);
  });

  it("un equipo nuevo no guarda notas de estado (C14)", () => {
    const result = changeCondition(aProduct({ condition: "used" }), "new", "Rayón lateral");
    expect(result.ok && result.value.conditionNotes).toBe("");
  });
});

describe("destacado (A9)", () => {
  it("destacar pone desde hoy y una fecha de fin opcional", () => {
    const result = featureProduct(aProduct(), today, endsOn);
    expect(result.ok && result.value.featured).toEqual({ since: today, until: endsOn });
    const open = featureProduct(aProduct(), today, null);
    expect(open.ok && open.value.featured).toEqual({ since: today, until: null });
  });

  it("cambiar la fecha de un destacado vigente conserva desde cuándo está destacado", () => {
    const featured = aProduct({ featured: { since: calendarDate("2026-10-10"), until: null } });
    const result = featureProduct(featured, today, endsOn);
    expect(result.ok && result.value.featured).toEqual({
      since: calendarDate("2026-10-10"),
      until: endsOn,
    });
  });

  it("volver a destacar uno vencido lo destaca desde hoy", () => {
    const expired = aProduct({
      featured: { since: calendarDate("2026-09-01"), until: calendarDate("2026-09-30") },
    });
    const result = featureProduct(expired, today, null);
    expect(result.ok && result.value.featured).toEqual({ since: today, until: null });
  });

  it("solo se destaca un producto disponible", () => {
    expect(featureProduct(aProduct({ status: "sold_out" }), today, null)).toEqual({
      ok: false,
      error: { code: "featured.not_available" },
    });
    expect(featureProduct(aProduct({ status: "hidden" }), today, null).ok).toBe(false);
  });

  it("la fecha de fin no puede ser anterior a hoy", () => {
    expect(issues(featureProduct(aProduct(), today, calendarDate("2026-10-15")))).toEqual([
      { field: "featured", code: "product.featured_invalid_period" },
    ]);
  });

  it("quitar el destacado lo deja vacío", () => {
    const featured = aProduct({ featured: { since: today, until: null } });
    const result = unfeatureProduct(featured);
    expect(result.ok && result.value.featured).toBeNull();
  });
});

describe("oferta (A10, A12)", () => {
  it("pone la oferta por porcentaje con la misma regla de redondeo que la vista previa", () => {
    const result = applyPromotion(
      aProduct({ price: cop(289_000) }),
      { kind: "percentage", percent: 15 },
      { startsOn: null, endsOn },
      today,
    );
    expect(result.ok && result.value.promotion).toEqual({
      price: 245_700,
      startsOn: null,
      endsOn,
    });
  });

  it("devuelve el error de la oferta tal cual (por ejemplo, ya vencida)", () => {
    const result = applyPromotion(
      aProduct(),
      { kind: "percentage", percent: 10 },
      { startsOn: null, endsOn: calendarDate("2026-10-15") },
      today,
    );
    expect(result).toEqual({ ok: false, error: { code: "promotion.already_ended" } });
  });

  it("reemplaza una oferta que ya tenía", () => {
    const result = applyPromotion(
      onSale,
      { kind: "final_price", price: 200_000 },
      { startsOn: calendarDate("2026-10-20"), endsOn },
      today,
    );
    expect(result.ok && result.value.promotion?.price).toBe(200_000);
  });

  it("quita la oferta en cualquier momento (A12)", () => {
    const result = removePromotion(onSale);
    expect(result.ok && result.value.promotion).toBeNull();
  });
});

describe("financiamiento (A11)", () => {
  it("acepta financiamiento con una nota opcional", () => {
    const result = changeFinancing(aProduct(), true, "  Consulta por WhatsApp. ");
    expect(result.ok && result.value.financing).toEqual({
      accepted: true,
      note: "Consulta por WhatsApp.",
    });
  });

  it("sin financiamiento no guarda la nota", () => {
    const result = changeFinancing(aProduct(), false, "Hasta 12 cuotas");
    expect(result.ok && result.value.financing).toEqual({ accepted: false, note: "" });
  });
});

const details: ProductDetails = {
  name: "  Impresora térmica de etiquetas ",
  categoryId: categoryId("impresoras"),
  reference: reference("IMP-001"),
  description: "  Para bodegas.  ",
  highlights: [" 203 dpi "],
  specifications: [{ label: " Ancho ", value: " 108 mm " }],
  images: [
    { src: " /fotos/a ", alt: "" },
    { src: "/fotos/b", alt: "  Vista lateral " },
    { src: "/fotos/c", alt: " " },
  ],
  modelKey: "  ",
};

describe("detalles (A1)", () => {
  it("edita los datos sin cambiar el slug y completa el texto alternativo de las fotos", () => {
    const product = aProduct({ slug: slug("enlace-estable") });
    const result = editProductDetails(product, details);
    expect(result.ok && result.value).toMatchObject({
      slug: "enlace-estable",
      name: "Impresora térmica de etiquetas",
      categoryId: "impresoras",
      reference: "IMP-001",
      description: "Para bodegas.",
      highlights: ["203 dpi"],
      specifications: [{ label: "Ancho", value: "108 mm" }],
      images: [
        { src: "/fotos/a", alt: "Impresora térmica de etiquetas" },
        { src: "/fotos/b", alt: "Vista lateral" },
        { src: "/fotos/c", alt: "Impresora térmica de etiquetas, foto 3" },
      ],
      modelKey: null,
    });
  });

  it("valida los detalles con las reglas del producto", () => {
    const result = editProductDetails(aProduct(), {
      ...details,
      images: [],
      specifications: [{ label: "Ancho", value: "" }],
    });
    expect(issues(result)).toEqual([
      { field: "images", code: "product.image_required" },
      { field: "specifications", code: "product.specification_incomplete" },
    ]);
  });
});

describe("videos (C3, A1)", () => {
  const youtube: ProductVideo = { kind: "youtube", source: "dQw4w9WgXcQ", title: "  Funcionando " };
  const vimeo: ProductVideo = { kind: "vimeo", source: "76979871", title: "" };
  const file: ProductVideo = {
    kind: "file",
    source: "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/a.mp4",
    title: "   ",
  };

  it("guarda los videos en el orden dado y recorta el título", () => {
    const result = changeVideos(aProduct({ name: "Impresora" }), [youtube, vimeo, file]);
    expect(result.ok && result.value.videos.map((video) => video.kind)).toEqual([
      "youtube",
      "vimeo",
      "file",
    ]);
    expect(result.ok && result.value.videos[0]?.title).toBe("Funcionando");
  });

  it("sin título, cada video toma el nombre del producto y su número, también el primero", () => {
    const result = changeVideos(aProduct({ name: "  Impresora láser " }), [vimeo, youtube, file]);
    expect(result.ok && result.value.videos.map((video) => video.title)).toEqual([
      "Impresora láser, video 1",
      "Funcionando",
      "Impresora láser, video 3",
    ]);
  });

  it("reemplaza los videos que tenía y puede dejarlos vacíos", () => {
    const withVideo = aProduct({ videos: [{ ...youtube, title: "Viejo" }] });
    const replaced = changeVideos(withVideo, [vimeo]);
    expect(replaced.ok && replaced.value.videos).toHaveLength(1);
    expect(replaced.ok && replaced.value.videos[0]?.kind).toBe("vimeo");
    const cleared = changeVideos(withVideo, []);
    expect(cleared.ok && cleared.value.videos).toEqual([]);
  });

  it("vuelve a validar: demasiados o un video inválido se rechazan con su motivo", () => {
    expect(
      issues(
        changeVideos(
          aProduct(),
          Array.from({ length: 7 }, () => youtube),
        ),
      ),
    ).toEqual([{ field: "videos", code: "product.too_many_videos" }]);
    expect(
      issues(changeVideos(aProduct(), [{ kind: "youtube", source: "corto", title: "x" }])),
    ).toEqual([{ field: "videos", code: "product.video_invalid" }]);
    expect(issues(changeVideos(aProduct(), [{ ...youtube, title: "a".repeat(121) }]))).toEqual([
      { field: "videos", code: "product.video_invalid" },
    ]);
  });

  it("editar los detalles no toca los videos", () => {
    const withVideos = aProduct({ videos: [{ ...youtube, title: "Funcionando" }] });
    const result = editProductDetails(withVideos, details);
    expect(result.ok && result.value.videos).toEqual([{ ...youtube, title: "Funcionando" }]);
  });

  it("cambiar el precio, el estado o la condición tampoco toca los videos", () => {
    const withVideos = aProduct({ videos: [{ ...youtube, title: "Funcionando" }] });
    const changes = [
      changePrice(withVideos, 14_000_000, today),
      changeStatus(withVideos, "sold_out"),
      changeCondition(withVideos, "used", "Con rayones"),
    ];
    for (const result of changes) expect(result.ok && result.value.videos).toHaveLength(1);
  });
});

describe("producto nuevo (A2)", () => {
  const props = {
    ...details,
    id: productId("nuevo"),
    slug: slug("impresora-termica-imp-001"),
    price: 1_250_000,
    condition: "new" as const,
    conditionNotes: "Sin uso",
    createdOn: today,
  };

  it("nace disponible, sin oferta, sin destacar y sin financiamiento", () => {
    const result = newProduct(props);
    expect(result.ok && result.value).toMatchObject({
      id: "nuevo",
      price: 1_250_000,
      condition: "new",
      conditionNotes: "",
      status: "available",
      promotion: null,
      featured: null,
      financing: { accepted: false, note: "" },
      createdOn: today,
      modelKey: null,
      videos: [],
    });
  });

  it("guarda el estado del equipo si no es nuevo", () => {
    const result = newProduct({ ...props, condition: "used", conditionNotes: " Revisado " });
    expect(result.ok && result.value.conditionNotes).toBe("Revisado");
  });

  it("solo exige nombre, precio y foto: reporta todo lo que falta a la vez", () => {
    expect(issues(newProduct({ ...props, name: "", price: Number.NaN, images: [] }))).toEqual([
      { field: "name", code: "product.name_length" },
      { field: "price", code: "product.price_required" },
      { field: "images", code: "product.image_required" },
    ]);
  });
});
