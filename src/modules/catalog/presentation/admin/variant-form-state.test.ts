import { describe, expect, it } from "vitest";

import { variantErrorMessage, type VariantState } from "./variant-form-state";

describe("errores de variantes en el idioma del dueño", () => {
  const codes: NonNullable<VariantState["error"]>["code"][] = [
    "admin_form.unreadable",
    "catalog_write.unauthorized",
    "variant.invalid_group",
    "variant.invalid_dimensions",
    "variant.invalid_options",
    "variant.duplicate_options",
    "variant.invalid_position",
    "variant.group_not_found",
    "variant.product_not_found",
    "variant.already_grouped",
    "variant.invalid_order",
  ];
  it.each(codes)("traduce %s y dice cómo corregirlo", (code) => {
    expect(variantErrorMessage({ code })).toMatch(/[A-ZÁÉÍÓÚ].+\./);
  });
});
