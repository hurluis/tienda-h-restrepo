import { describe, expect, it } from "vitest";

import { calendarDate, cop } from "@/shared/kernel";

import { aProduct } from "../testing/product-builder";

import { quotePrice } from "./pricing";

const endsOn = calendarDate("2026-10-31");

describe("quotePrice", () => {
  it("sin oferta cobra el precio normal", () => {
    expect(quotePrice(aProduct({ price: cop(289_000) }), calendarDate("2026-10-16"))).toEqual({
      amount: 289_000,
      regularAmount: 289_000,
      onSale: false,
      savings: 0,
      discountPercent: 0,
      offerEndsOn: null,
    });
  });

  it("con oferta vigente muestra precio, ahorro, porcentaje y fecha (requisito C17)", () => {
    const product = aProduct({
      price: cop(289_000),
      promotion: { price: cop(245_700), startsOn: null, endsOn },
    });
    expect(quotePrice(product, calendarDate("2026-10-31"))).toEqual({
      amount: 245_700,
      regularAmount: 289_000,
      onSale: true,
      savings: 43_300,
      discountPercent: 15,
      offerEndsOn: endsOn,
    });
  });

  it("al vencer vuelve solo al precio normal (requisito C18)", () => {
    const product = aProduct({
      price: cop(289_000),
      promotion: { price: cop(245_700), startsOn: null, endsOn },
    });
    expect(quotePrice(product, calendarDate("2026-11-01")).amount).toBe(289_000);
  });

  it("antes de empezar todavía cobra el precio normal", () => {
    const promotion = { price: cop(90_000), startsOn: calendarDate("2026-10-20"), endsOn };
    expect(
      quotePrice(aProduct({ price: cop(100_000), promotion }), calendarDate("2026-10-19")).onSale,
    ).toBe(false);
  });

  it("defensivo: si un dato guardado quedó inválido, nunca cobra más que el precio normal", () => {
    const promotion = { price: cop(100_000), startsOn: null, endsOn };
    expect(
      quotePrice(aProduct({ price: cop(90_000), promotion }), calendarDate("2026-10-16")).amount,
    ).toBe(90_000);
  });

  it("nunca muestra 0 % cuando sí hay ahorro", () => {
    const promotion = { price: cop(9_990_000), startsOn: null, endsOn };
    expect(
      quotePrice(aProduct({ price: cop(10_000_000), promotion }), calendarDate("2026-10-16"))
        .discountPercent,
    ).toBe(1);
  });

  it("una oferta igual al precio normal no es oferta", () => {
    const promotion = { price: cop(100_000), startsOn: null, endsOn };
    expect(
      quotePrice(aProduct({ price: cop(100_000), promotion }), calendarDate("2026-10-16")),
    ).toMatchObject({
      onSale: false,
      discountPercent: 0,
      offerEndsOn: null,
    });
  });

  it("el porcentaje mostrado nunca llega a 100 %", () => {
    const promotion = { price: cop(1), startsOn: null, endsOn };
    expect(
      quotePrice(aProduct({ price: cop(10_000_000), promotion }), calendarDate("2026-10-16"))
        .discountPercent,
    ).toBe(99);
  });
});
