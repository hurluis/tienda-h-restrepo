import type { CalendarDate } from "./calendar-date";
import { BUSINESS_TIME_ZONE } from "./calendar-date";

/** Idioma y formatos del negocio: español de Colombia. */
export const LOCALE = "es-CO";

const integerFormat = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });

/** `1234500` → `"1.234.500"` (sin signo). */
export const formatInteger = (value: number): string => integerFormat.format(value);

/** `1234500` → `"$ 1.234.500"`. Formato usado en toda la tienda y en los mensajes. */
export const formatCop = (value: number): string => `$ ${formatInteger(value)}`;

const atNoon = (date: CalendarDate) => new Date(`${date}T17:00:00Z`);

const longDateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "long",
  timeZone: BUSINESS_TIME_ZONE,
});

const shortDateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  timeZone: BUSINESS_TIME_ZONE,
});

/** `2026-10-30` → `"30 de octubre"`. */
export const formatLongDate = (date: CalendarDate): string => longDateFormat.format(atNoon(date));

/** `2026-10-30` → `"30 de oct"`. */
export const formatShortDate = (date: CalendarDate): string =>
  shortDateFormat.format(atNoon(date)).replace(".", "");

/** Minúsculas y sin tildes, para búsquedas: `"Tóner"` → `"toner"`. */
export const normalizeForSearch = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
