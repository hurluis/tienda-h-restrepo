import { err, ok, type Result } from "./result";

declare const calendarDateBrand: unique symbol;

/**
 * Día del calendario sin hora, en formato ISO `AAAA-MM-DD`.
 *
 * Las promociones y los destacados vencen "al final del día" en hora de Colombia, así que el
 * negocio razona en días, no en instantes. El formato ISO permite comparar con `<` y `>`.
 */
export type CalendarDate = string & { readonly [calendarDateBrand]: "CalendarDate" };

export type CalendarDateError = { readonly code: "calendar_date.invalid"; readonly value: string };

/** Zona horaria del negocio. Colombia no tiene horario de verano. */
export const BUSINESS_TIME_ZONE = "America/Bogota";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function parseCalendarDate(value: string): Result<CalendarDate, CalendarDateError> {
  if (!ISO_DATE.test(value)) return err({ code: "calendar_date.invalid", value });
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
    ? ok(value as CalendarDate)
    : err({ code: "calendar_date.invalid", value });
}

export function calendarDate(value: string): CalendarDate {
  const parsed = parseCalendarDate(value);
  if (!parsed.ok) throw new RangeError(`Fecha inválida: ${value}`);
  return parsed.value;
}

const businessDayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: BUSINESS_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Día del calendario en Colombia para un instante dado. */
export const businessDateOf = (instant: Date): CalendarDate =>
  calendarDate(businessDayFormat.format(instant));

export function addDays(date: CalendarDate, days: number): CalendarDate {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return calendarDate(next.toISOString().slice(0, 10));
}

/** `true` si `date` está dentro del rango, con ambos extremos incluidos. `null` es abierto. */
export const isDateWithin = (
  date: CalendarDate,
  from: CalendarDate | null,
  until: CalendarDate | null,
): boolean => (from === null || date >= from) && (until === null || date <= until);

/** Segundos que faltan para la medianoche de Colombia (inicio del día siguiente). */
export function secondsUntilBusinessMidnight(instant: Date): number {
  const tomorrow = addDays(businessDateOf(instant), 1);
  // Colombia está en UTC-5 todo el año.
  const midnight = new Date(`${tomorrow}T05:00:00Z`);
  return Math.max(1, Math.ceil((midnight.getTime() - instant.getTime()) / 1000));
}
