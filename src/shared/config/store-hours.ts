/** Horario de la tienda en minutos desde la medianoche de Bogotá. Día 0 = domingo. */
export interface OpeningSlot {
  readonly days: readonly number[];
  readonly opens: number;
  readonly closes: number;
  readonly closesLabel: string;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "Abierto ahora, hasta las 6:00 p. m." o "Cerrado ahora", según la hora de Colombia. */
export function storeStatusAt(
  now: Date,
  schedule: readonly OpeningSlot[],
): { readonly open: boolean; readonly text: string } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Bogota",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  const day = WEEKDAYS.indexOf(part("weekday"));
  const minutes = Number(part("hour")) * 60 + Number(part("minute"));
  const slot = schedule.find(
    (item) => item.days.includes(day) && minutes >= item.opens && minutes < item.closes,
  );
  return slot === undefined
    ? { open: false, text: "Cerrado ahora" }
    : { open: true, text: `Abierto ahora, hasta las ${slot.closesLabel}` };
}
