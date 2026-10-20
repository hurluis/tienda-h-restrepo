import { describe, expect, it } from "vitest";

import { calendarDate, cop } from "@/shared/kernel";
import { fixedClock } from "@/shared/testing/fixed-clock";

import { createPromotion } from "../../domain";
import { TODAY_INSTANT } from "../../testing/catalog-fixture";

import { makePreviewPromotion, previewPromotion } from "./preview-promotion";

const period = { startsOn: null, endsOn: "2026-10-31" };

describe("vista previa de la oferta (A10, ADR-0014 punto 3)", () => {
  it("muestra el precio, el ahorro y el porcentaje que quedarán guardados", () => {
    expect(
      previewPromotion(289_000, { kind: "percentage", percent: 15 }, period, "2026-10-16"),
    ).toEqual({
      ok: true,
      value: { price: 245_700, regularPrice: 289_000, savings: 43_300, discountPercent: 15 },
    });
  });

  it("coincide con lo que guarda createPromotion en los empates de media centena", () => {
    for (const [regular, percent] of [
      [289_000, 55],
      [459_000, 55],
      [101_000, 55],
    ] as const) {
      const saved = createPromotion(
        cop(regular),
        { kind: "percentage", percent },
        { startsOn: null, endsOn: calendarDate("2026-10-31") },
        calendarDate("2026-10-16"),
      );
      const preview = previewPromotion(
        regular,
        { kind: "percentage", percent },
        period,
        "2026-10-16",
      );
      expect(preview.ok && preview.value.price).toBe(saved.ok && saved.value.price);
    }
  });

  it("con precio final calcula el porcentaje como lo muestra la tienda", () => {
    const preview = previewPromotion(
      13_200_000,
      { kind: "final_price", price: 11_220_000 },
      period,
      "2026-10-16",
    );
    expect(preview.ok && preview.value.discountPercent).toBe(15);
  });

  it("explica por qué no se puede: vencida, fechas, porcentaje o sin precio normal", () => {
    const percent = { kind: "percentage", percent: 10 } as const;
    expect(previewPromotion(100_000, percent, period, "2026-11-01")).toEqual({
      ok: false,
      error: { code: "promotion.already_ended" },
    });
    expect(
      previewPromotion(100_000, percent, { startsOn: null, endsOn: "" }, "2026-10-16"),
    ).toEqual({ ok: false, error: { code: "admin_product.invalid_date", field: "endsOn" } });
    expect(
      previewPromotion(100_000, { kind: "percentage", percent: 0 }, period, "2026-10-16"),
    ).toMatchObject({ ok: false, error: { code: "promotion.invalid_percent" } });
    expect(previewPromotion(Number.NaN, percent, period, "2026-10-16")).toEqual({
      ok: false,
      error: { code: "promotion.invalid_price" },
    });
    expect(
      previewPromotion(0, { kind: "final_price", price: 5_000 }, period, "2026-10-16"),
    ).toEqual({ ok: false, error: { code: "promotion.not_a_discount" } });
  });

  it("en el servidor toma el día de hoy del reloj", () => {
    const preview = makePreviewPromotion({ clock: fixedClock(TODAY_INSTANT) });
    expect(
      preview(
        100_000,
        { kind: "percentage", percent: 10 },
        { startsOn: null, endsOn: "2026-10-15" },
      ),
    ).toEqual({ ok: false, error: { code: "promotion.already_ended" } });
  });
});
