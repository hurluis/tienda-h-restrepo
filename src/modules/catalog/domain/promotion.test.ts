import { describe, expect, it } from "vitest";

import { calendarDate, cop } from "@/shared/kernel";

import { createPromotion, isPromotionActive, validatePromotion } from "./promotion";

const today = calendarDate("2026-10-16");
const until = calendarDate("2026-10-31");
const period = { startsOn: null, endsOn: until };

describe("createPromotion", () => {
  it("calcula el precio con porcentaje y redondea a la centena", () => {
    const result = createPromotion(
      cop(289_000),
      { kind: "percentage", percent: 15 },
      period,
      today,
    );
    expect(result).toEqual({ ok: true, value: { price: 245_700, startsOn: null, endsOn: until } });
  });

  it("acepta un precio final", () => {
    const result = createPromotion(
      cop(13_200_000),
      { kind: "final_price", price: 11_220_000 },
      period,
      today,
    );
    expect(result.ok && result.value.price).toBe(11_220_000);
  });

  it("redondea con aritmética entera (sin errores de coma flotante)", () => {
    // 101.000 con 55 % = 45.450 → 45.500 (la coma flotante daba 45.400).
    const result = createPromotion(
      cop(101_000),
      { kind: "percentage", percent: 55 },
      period,
      today,
    );
    expect(result.ok && result.value.price).toBe(45_500);
  });

  it("los empates de media centena se redondean siempre hacia arriba", () => {
    const price = (regular: number, percent: number) => {
      const result = createPromotion(cop(regular), { kind: "percentage", percent }, period, today);
      return result.ok ? result.value.price : null;
    };
    expect(price(289_000, 15)).toBe(245_700); // 245.650
    expect(price(289_000, 55)).toBe(130_100); // 130.050
    expect(price(459_000, 55)).toBe(206_600); // 206.550
  });

  it("un porcentaje que al redondear iguala el precio normal no es descuento (A10)", () => {
    expect(createPromotion(cop(1_000), { kind: "percentage", percent: 1 }, period, today)).toEqual({
      ok: false,
      error: { code: "promotion.not_a_discount" },
    });
  });

  it("rechaza un precio final con más del 90 % de descuento (error de digitación)", () => {
    expect(
      createPromotion(cop(34_900_000), { kind: "final_price", price: 1 }, period, today),
    ).toEqual({
      ok: false,
      error: { code: "promotion.discount_too_large", maxPercent: 90 },
    });
    expect(
      createPromotion(cop(100_000), { kind: "final_price", price: 10_000 }, period, today).ok,
    ).toBe(true);
  });

  it.each([0, 0.5, 12.5, 91, Number.NaN])("rechaza el porcentaje %s", (percent) => {
    expect(createPromotion(cop(100_000), { kind: "percentage", percent }, period, today)).toEqual({
      ok: false,
      error: { code: "promotion.invalid_percent", min: 1, max: 90 },
    });
  });

  it.each([0, -10, 10.5])("rechaza el precio final %s", (price) => {
    expect(createPromotion(cop(100_000), { kind: "final_price", price }, period, today)).toEqual({
      ok: false,
      error: { code: "promotion.invalid_price" },
    });
  });

  it("rechaza un descuento que redondea a cero", () => {
    expect(createPromotion(cop(100), { kind: "percentage", percent: 90 }, period, today)).toEqual({
      ok: false,
      error: { code: "promotion.invalid_price" },
    });
  });

  it("rechaza precios que no son un descuento", () => {
    expect(
      createPromotion(cop(100_000), { kind: "final_price", price: 100_000 }, period, today),
    ).toEqual({
      ok: false,
      error: { code: "promotion.not_a_discount" },
    });
  });

  it("rechaza periodos invertidos y ofertas ya vencidas", () => {
    const inverted = { startsOn: calendarDate("2026-11-01"), endsOn: until };
    expect(
      createPromotion(cop(100_000), { kind: "percentage", percent: 10 }, inverted, today),
    ).toEqual({
      ok: false,
      error: { code: "promotion.invalid_period" },
    });
    const past = { startsOn: null, endsOn: calendarDate("2026-10-15") };
    expect(createPromotion(cop(100_000), { kind: "percentage", percent: 10 }, past, today)).toEqual(
      {
        ok: false,
        error: { code: "promotion.already_ended" },
      },
    );
  });

  it("permite programar una oferta que empieza en el futuro", () => {
    const future = { startsOn: calendarDate("2026-10-20"), endsOn: until };
    expect(
      createPromotion(cop(100_000), { kind: "percentage", percent: 10 }, future, today).ok,
    ).toBe(true);
  });
});

describe("validatePromotion (toda promoción guardada)", () => {
  const regular = cop(1_000_000);
  const valid = { price: cop(900_000), startsOn: null, endsOn: until };

  it("acepta una promoción vencida: guardarla es válido, solo deja de aplicar", () => {
    const expired = { ...valid, endsOn: calendarDate("2020-01-01") };
    expect(validatePromotion(regular, expired)).toEqual({ ok: true, value: expired });
  });

  it.each([
    [{ ...valid, price: cop(0) }, "promotion.invalid_price"],
    [{ ...valid, price: 10.5 as never }, "promotion.invalid_price"],
    [{ ...valid, price: cop(1_000_000) }, "promotion.not_a_discount"],
    [{ ...valid, price: cop(99_999) }, "promotion.discount_too_large"],
    [{ ...valid, startsOn: calendarDate("2026-11-01") }, "promotion.invalid_period"],
  ])("rechaza %o con %s", (promotion, code) => {
    const result = validatePromotion(regular, promotion);
    expect(!result.ok && result.error.code).toBe(code);
  });
});

describe("isPromotionActive", () => {
  const promotion = { price: cop(90_000), startsOn: calendarDate("2026-10-10"), endsOn: until };

  it("está vigente entre las dos fechas, ambas incluidas", () => {
    expect(isPromotionActive(promotion, calendarDate("2026-10-10"))).toBe(true);
    expect(isPromotionActive(promotion, until)).toBe(true);
  });

  it("vuelve sola al precio normal el día siguiente al fin (requisito C18)", () => {
    expect(isPromotionActive(promotion, calendarDate("2026-11-01"))).toBe(false);
    expect(isPromotionActive(promotion, calendarDate("2026-10-09"))).toBe(false);
  });
});
