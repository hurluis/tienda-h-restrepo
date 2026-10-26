import { describe, expect, it } from "vitest";

import type {
  AdminProductError,
  BulkChangeError,
  BulkSkipReasonDto,
  PhotoUploadError,
} from "../../application";
import type { ProductIssueCode } from "../../domain";

import type { AdminFormError } from "./admin-form-state";
import {
  adminFieldErrors,
  adminProductErrorMessage,
  bulkErrorMessage,
  bulkSkipMessage,
  isOfferConflict,
  photoUploadErrorMessage,
  productIssueMessage,
} from "./admin-messages";

const productErrors: (AdminProductError | AdminFormError)[] = [
  { code: "admin_product.not_found" },
  { code: "admin_product.reference_taken", reference: "TN-401" },
  { code: "reference.invalid", value: "TN 401" },
  { code: "admin_product.invalid_date", field: "startsOn" },
  { code: "admin_product.invalid_date", field: "endsOn" },
  { code: "admin_product.invalid_date", field: "until" },
  { code: "admin_product.category_not_found" },
  { code: "admin_product.invalid_video", index: 0, reason: "invalid_url" },
  { code: "admin_product.invalid_video", index: 2, reason: "host_not_allowed" },
  { code: "featured.not_available" },
  { code: "promotion.invalid_percent", min: 1, max: 90 },
  { code: "promotion.invalid_price" },
  { code: "promotion.not_a_discount" },
  { code: "promotion.discount_too_large", maxPercent: 90 },
  { code: "promotion.invalid_period" },
  { code: "promotion.already_ended" },
  { code: "product.invalid", issues: [{ field: "name", code: "product.name_length" }] },
  { code: "catalog_write.unauthorized" },
  { code: "admin_form.unreadable" },
];

const issueCodes: ProductIssueCode[] = [
  "product.name_length",
  "product.price_required",
  "product.image_required",
  "product.image_src_empty",
  "product.too_many_videos",
  "product.video_invalid",
  "product.specification_incomplete",
  "product.highlight_empty",
  "product.featured_invalid_period",
  "promotion.invalid_percent",
  "promotion.invalid_price",
  "promotion.not_a_discount",
  "promotion.discount_too_large",
  "promotion.invalid_period",
];

describe("textos de error del panel", () => {
  it.each(productErrors)("cada error de producto tiene su texto: %o", (error) => {
    expect(adminProductErrorMessage(error).length).toBeGreaterThan(10);
  });

  it.each(issueCodes)("cada problema de un producto tiene su texto: %s", (code) => {
    expect(productIssueMessage(code).length).toBeGreaterThan(10);
  });

  it("los textos usan los datos del error", () => {
    expect(
      adminProductErrorMessage({ code: "admin_product.reference_taken", reference: "TN-401" }),
    ).toContain("TN-401");
    expect(adminProductErrorMessage({ code: "promotion.invalid_percent", min: 1, max: 90 })).toBe(
      "El descuento debe ser un número entero entre 1 % y 90 %.",
    );
    expect(
      adminProductErrorMessage({
        code: "product.invalid",
        issues: [
          { field: "price", code: "product.price_required" },
          { field: "images", code: "product.image_required" },
        ],
      }),
    ).toBe("Escribe el precio normal en pesos, mayor que 0. Agrega al menos una foto.");
  });

  it("los textos de los videos dicen el límite y cuál video falló, contando desde 1 (videos)", () => {
    expect(productIssueMessage("product.too_many_videos")).toBe(
      "Puedes agregar hasta 6 videos por producto.",
    );
    expect(productIssueMessage("product.video_invalid")).toBe(
      "Revisa los videos: cada uno necesita un enlace válido y un título de hasta 120 caracteres.",
    );
    expect(
      adminProductErrorMessage({
        code: "admin_product.invalid_video",
        index: 0,
        reason: "invalid_url",
      }),
    ).toBe(
      "El video 1 no tiene un enlace válido. Pega un enlace de YouTube o Vimeo, o un enlace directo a un archivo .mp4 o .webm.",
    );
    expect(
      adminProductErrorMessage({
        code: "admin_product.invalid_video",
        index: 2,
        reason: "host_not_allowed",
      }),
    ).toBe(
      "El video 3 está en un sitio que la tienda no admite. Súbelo a YouTube o Vimeo, o al almacenamiento de la tienda.",
    );
  });

  it("el error de un video se marca en el campo de videos si el formulario lo muestra", () => {
    const error = { code: "admin_product.invalid_video", index: 1, reason: "invalid_url" } as const;
    expect(adminFieldErrors(error, ["videos"]).fields.videos).toContain("El video 2");
    expect(adminFieldErrors(error, ["name"])).toEqual({
      fields: {},
      general: adminProductErrorMessage(error),
    });
  });

  it("reparte los errores entre los campos que muestra el formulario y el texto general", () => {
    const all = ["name", "images", "reference", "categoryId", "endsOn"] as const;
    expect(adminFieldErrors(null, all)).toEqual({ fields: {}, general: null });
    expect(
      adminFieldErrors(
        {
          code: "product.invalid",
          issues: [
            { field: "images", code: "product.image_required" },
            { field: "images", code: "product.image_src_empty" },
            { field: "name", code: "product.name_length" },
          ],
        },
        all,
      ),
    ).toEqual({
      fields: {
        images:
          "Agrega al menos una foto. Una de las fotos no quedó bien subida. Quítala y vuelve a agregarla.",
        name: "Escribe un nombre de 3 a 120 caracteres.",
      },
      general: null,
    });
    expect(adminFieldErrors({ code: "reference.invalid", value: "x" }, all).fields).toHaveProperty(
      "reference",
    );
    expect(
      adminFieldErrors({ code: "admin_product.category_not_found" }, all).fields,
    ).toHaveProperty("categoryId");
    expect(adminFieldErrors({ code: "admin_product.invalid_date", field: "endsOn" }, all)).toEqual({
      fields: { endsOn: "Elige hasta qué día va la oferta." },
      general: null,
    });
    expect(adminFieldErrors({ code: "catalog_write.unauthorized" }, all)).toEqual({
      fields: {},
      general: "Tu sesión venció. Vuelve a ingresar para guardar los cambios.",
    });
  });

  it("lo que el formulario no muestra pasa al texto general", () => {
    expect(
      adminFieldErrors(
        {
          code: "product.invalid",
          issues: [
            { field: "price", code: "product.price_required" },
            { field: "promotion", code: "promotion.not_a_discount" },
          ],
        },
        ["price"],
      ),
    ).toEqual({
      fields: { price: "Escribe el precio normal en pesos, mayor que 0." },
      general: "La oferta debe quedar por debajo del precio normal.",
    });
  });

  it("reconoce cuándo el precio nuevo choca con la oferta (ADR-0014 punto 2)", () => {
    expect(
      isOfferConflict({
        code: "product.invalid",
        issues: [{ field: "promotion", code: "promotion.not_a_discount" }],
      }),
    ).toBe(true);
    expect(
      isOfferConflict({
        code: "product.invalid",
        issues: [{ field: "price", code: "product.price_required" }],
      }),
    ).toBe(false);
    expect(isOfferConflict({ code: "admin_product.not_found" })).toBe(false);
    expect(isOfferConflict(null)).toBe(false);
  });

  it.each<PhotoUploadError | AdminFormError>([
    { code: "photo.empty" },
    { code: "photo.unsupported_type" },
    { code: "catalog_write.unauthorized" },
    { code: "admin_form.unreadable" },
  ])("cada error de foto tiene su texto: %o", (error) => {
    expect(photoUploadErrorMessage(error).length).toBeGreaterThan(10);
  });

  it("dice el tope de las fotos en megas", () => {
    expect(photoUploadErrorMessage({ code: "photo.too_large", maxBytes: 1_572_864 })).toContain(
      "1,5 MB",
    );
  });

  it.each<BulkChangeError | AdminFormError>([
    { code: "bulk.no_products" },
    { code: "admin_product.invalid_date", field: "endsOn" },
    { code: "admin_product.category_not_found" },
    { code: "catalog_write.unauthorized" },
    { code: "admin_form.unreadable" },
    { code: "promotion.invalid_percent", min: 1, max: 90 },
    { code: "promotion.invalid_price" },
    { code: "promotion.invalid_period" },
    { code: "promotion.already_ended" },
  ])("cada error de un descuento a varios tiene su texto: %o", (error) => {
    expect(bulkErrorMessage(error).length).toBeGreaterThan(10);
  });

  it.each<BulkSkipReasonDto>([
    { code: "admin_product.not_found" },
    { code: "promotion.none" },
    { code: "promotion.not_a_discount" },
    { code: "promotion.discount_too_large", maxPercent: 90 },
    { code: "promotion.invalid_price" },
    { code: "product.invalid" },
  ])("cada motivo para omitir un producto tiene su texto: %o", (reason) => {
    expect(bulkSkipMessage(reason).length).toBeGreaterThan(5);
  });
});
