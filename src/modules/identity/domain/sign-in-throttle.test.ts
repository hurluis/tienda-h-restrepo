import { describe, expect, it } from "vitest";

import {
  type FailureCount,
  isForgotten,
  lockSeconds,
  recordFailure,
  retryAfterSeconds,
  SIGN_IN_THROTTLE,
} from "./sign-in-throttle";

const now = new Date("2026-10-20T15:00:00Z");
const ago = (seconds: number) => new Date(now.getTime() - seconds * 1000);
const later = (seconds: number) => new Date(now.getTime() + seconds * 1000);
const { pair, client } = SIGN_IN_THROTTLE;

describe("lockSeconds (sección 3.1.3)", () => {
  it.each([
    [4, 0],
    [5, 60],
    [6, 120],
    [7, 240],
    [10, 1_920],
    [11, 3_600],
    [30, 3_600],
  ])("por correo y origen, %i fallos seguidos bloquean %i segundos", (failures, seconds) => {
    expect(lockSeconds(pair, failures)).toBe(seconds);
  });

  it.each([
    [19, 0],
    [20, 1_800],
    [21, 1_800],
    [40, 1_800],
  ])("por origen, %i fallos bloquean %i segundos", (failures, seconds) => {
    expect(lockSeconds(client, failures)).toBe(seconds);
  });
});

describe("recordFailure", () => {
  it("el primer fallo empieza el contador sin bloquear", () => {
    expect(recordFailure(pair, undefined, now)).toEqual({
      failures: 1,
      lastFailureAt: now,
      lockedUntil: null,
    });
  });

  it("el quinto fallo seguido bloquea un minuto desde ahora", () => {
    const previous = { failures: 4, lastFailureAt: ago(10), lockedUntil: null };
    expect(recordFailure(pair, previous, now)).toEqual({
      failures: 5,
      lastFailureAt: now,
      lockedUntil: later(60),
    });
  });

  it("vuelve a empezar tras más de una hora sin fallos, no a la hora justa", () => {
    const at = (seconds: number): FailureCount => ({
      failures: 4,
      lastFailureAt: ago(seconds),
      lockedUntil: null,
    });
    expect(recordFailure(pair, at(3_600), now).failures).toBe(5);
    expect(recordFailure(pair, at(3_600.001), now)).toEqual({
      failures: 1,
      lastFailureAt: now,
      lockedUntil: null,
    });
  });

  it("por origen bloquea media hora al fallo 20", () => {
    const previous = { failures: 19, lastFailureAt: ago(1), lockedUntil: null };
    expect(recordFailure(client, previous, now).lockedUntil).toEqual(later(1_800));
  });
});

describe("retryAfterSeconds", () => {
  const locked = (until: Date): FailureCount => ({
    failures: 5,
    lastFailureAt: ago(1),
    lockedUntil: until,
  });

  it("sin contadores, sin bloqueo o con el bloqueo ya vencido no hay que esperar", () => {
    expect(retryAfterSeconds([undefined, undefined], now)).toBeNull();
    expect(retryAfterSeconds([{ failures: 3, lastFailureAt: now, lockedUntil: null }], now)).toBe(
      null,
    );
    expect(retryAfterSeconds([locked(now)], now)).toBeNull();
    expect(retryAfterSeconds([locked(ago(5))], now)).toBeNull();
  });

  it("redondea hacia arriba y nunca dice cero segundos", () => {
    expect(retryAfterSeconds([locked(later(0.2))], now)).toBe(1);
    expect(retryAfterSeconds([locked(later(59.5))], now)).toBe(60);
  });

  it("con dos bloqueos manda el que más dura", () => {
    expect(retryAfterSeconds([locked(later(60)), locked(later(1_800))], now)).toBe(1_800);
  });
});

describe("isForgotten", () => {
  it("se olvida un contador de hace más de un día que ya no bloquea", () => {
    const old = { failures: 2, lastFailureAt: ago(86_400.001), lockedUntil: null };
    expect(isForgotten(old, now)).toBe(true);
    expect(isForgotten({ ...old, lockedUntil: ago(1) }, now)).toBe(true);
  });

  it("se conserva si es de hace un día o menos, o si sigue bloqueando", () => {
    expect(isForgotten({ failures: 2, lastFailureAt: ago(86_400), lockedUntil: null }, now)).toBe(
      false,
    );
    expect(
      isForgotten({ failures: 9, lastFailureAt: ago(90_000), lockedUntil: later(1) }, now),
    ).toBe(false);
  });
});
