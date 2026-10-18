import { describe, expect, it } from "vitest";

import { calendarDate } from "./calendar-date";
import {
  formatCop,
  formatInteger,
  formatLongDate,
  formatShortDate,
  normalizeForSearch,
} from "./locale";

describe("formatos es-CO", () => {
  it("formatea pesos con punto de miles", () => {
    expect(formatInteger(34_900_000)).toBe("34.900.000");
    expect(formatCop(23_500)).toBe("$ 23.500");
  });

  it("formatea fechas en español", () => {
    expect(formatLongDate(calendarDate("2026-10-30"))).toBe("30 de octubre");
    expect(formatShortDate(calendarDate("2026-10-30"))).toBe("30 de oct");
  });

  it("normaliza texto para búsquedas", () => {
    expect(normalizeForSearch("  Tóner Compatible ")).toBe("toner compatible");
  });
});
