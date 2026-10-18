import type { Clock } from "@/shared/kernel";

/** Reloj detenido en un instante, para pruebas deterministas. */
export const fixedClock = (isoInstant: string): Clock => ({ now: () => new Date(isoInstant) });
