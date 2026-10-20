import type { Clock } from "@/shared/kernel";

/** Reloj que solo avanza cuando la prueba lo pide: para vencer sesiones y bloqueos sin esperar. */
export function manualClock(isoInstant: string) {
  let now = new Date(isoInstant).getTime();
  const clock: Clock = { now: () => new Date(now) };
  return {
    clock,
    travel: (seconds: number) => {
      now += seconds * 1000;
    },
  };
}
