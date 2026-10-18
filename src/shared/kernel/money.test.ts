import { describe, expect, it } from "vitest";

import { cop, multiplyCop, parseCop, roundCop, sumCop } from "./money";

describe("Cop", () => {
  it("acepta enteros no negativos", () => {
    expect(parseCop(0)).toEqual({ ok: true, value: 0 });
    expect(parseCop(23_500)).toEqual({ ok: true, value: 23_500 });
  });

  it.each([-1, 10.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 60])("rechaza %s", (value) => {
    expect(parseCop(value)).toEqual({ ok: false, error: { code: "money.invalid", value } });
  });

  it("cop() lanza con valores inválidos", () => {
    expect(() => cop(-5)).toThrow(RangeError);
  });

  it("multiplica y suma", () => {
    expect(multiplyCop(cop(245_000), 3)).toBe(735_000);
    expect(sumCop([cop(1_000), cop(2_500)])).toBe(3_500);
    expect(sumCop([])).toBe(0);
  });

  it("redondea al paso indicado", () => {
    expect(roundCop(245_650, 100)).toBe(245_700);
    expect(roundCop(245_640, 100)).toBe(245_600);
    expect(roundCop(21_150, 1_000)).toBe(21_000);
  });
});

describe("unwrap", () => {
  it("devuelve el valor de un resultado correcto y lanza con uno fallido", async () => {
    const { unwrap } = await import("./result");
    expect(unwrap(parseCop(5))).toBe(5);
    expect(() => unwrap(parseCop(-1))).toThrow(/money.invalid/);
  });
});
