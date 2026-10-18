import { describe, expect, it } from "vitest";

import {
  addDays,
  businessDateOf,
  calendarDate,
  isDateWithin,
  parseCalendarDate,
  secondsUntilBusinessMidnight,
} from "./calendar-date";

describe("CalendarDate", () => {
  it("acepta fechas ISO reales", () => {
    expect(parseCalendarDate("2026-02-28")).toEqual({ ok: true, value: "2026-02-28" });
    expect(parseCalendarDate("2028-02-29")).toEqual({ ok: true, value: "2028-02-29" });
  });

  it.each(["2026-02-30", "2026-13-01", "26-01-01", "2026-1-1", "hoy", ""])(
    "rechaza %s",
    (value) => {
      expect(parseCalendarDate(value).ok).toBe(false);
    },
  );

  it("calendarDate() lanza con fechas inválidas", () => {
    expect(() => calendarDate("2026-02-30")).toThrow(RangeError);
  });

  it("usa el día de Colombia, no el de UTC", () => {
    // 2026-10-16 03:00 UTC = 2026-10-15 22:00 en Bogotá.
    expect(businessDateOf(new Date("2026-10-16T03:00:00Z"))).toBe("2026-10-15");
    // 2026-10-16 05:00 UTC = 2026-10-16 00:00 en Bogotá.
    expect(businessDateOf(new Date("2026-10-16T05:00:00Z"))).toBe("2026-10-16");
  });

  it("suma días cruzando meses y años", () => {
    expect(addDays(calendarDate("2026-12-30"), 3)).toBe("2027-01-02");
    expect(addDays(calendarDate("2026-03-01"), -1)).toBe("2026-02-28");
  });

  it("compara rangos con extremos incluidos y abiertos", () => {
    const d = calendarDate("2026-10-16");
    expect(isDateWithin(d, calendarDate("2026-10-16"), calendarDate("2026-10-16"))).toBe(true);
    expect(isDateWithin(d, null, calendarDate("2026-10-15"))).toBe(false);
    expect(isDateWithin(d, calendarDate("2026-10-17"), null)).toBe(false);
    expect(isDateWithin(d, null, null)).toBe(true);
  });

  it("calcula los segundos hasta la medianoche de Colombia", () => {
    // 23:00 en Bogotá → falta una hora.
    expect(secondsUntilBusinessMidnight(new Date("2026-10-17T04:00:00Z"))).toBe(3_600);
    // Exactamente medianoche → un día completo.
    expect(secondsUntilBusinessMidnight(new Date("2026-10-17T05:00:00Z"))).toBe(86_400);
  });
});
