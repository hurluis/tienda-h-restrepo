import { describe, expect, it } from "vitest";

import { catalogCacheLifetime } from "./cache-lifetime";

/** Inicio del día 2026-10-17 en Bogotá (UTC-5). */
const MIDNIGHT = Date.parse("2026-10-17T05:00:00Z");

describe("catalogCacheLifetime", () => {
  it("de día, refresca cada 15 minutos y expira en una hora", () => {
    expect(catalogCacheLifetime(new Date("2026-10-16T15:00:00Z"))).toEqual({
      stale: 300,
      revalidate: 900,
      expire: 3_600,
    });
  });

  it("cerca de medianoche revalida justo a medianoche", () => {
    // 23:50 en Bogotá: faltan 600 s.
    expect(catalogCacheLifetime(new Date(MIDNIGHT - 600_000))).toEqual({
      stale: 300,
      revalidate: 600,
      expire: 601,
    });
    // 23:59:59: falta 1 s.
    expect(catalogCacheLifetime(new Date(MIDNIGHT - 1_000))).toEqual({
      stale: 30,
      revalidate: 1,
      expire: 300,
    });
  });

  it("en todos los segundos del día cumple las reglas de prerender de Next.js 16", () => {
    const violations: string[] = [];
    for (let second = 0; second < 86_400; second += 1) {
      const { stale, revalidate, expire } = catalogCacheLifetime(
        new Date(MIDNIGHT - 86_400_000 + second * 1_000),
      );
      const untilMidnight = 86_400 - second;
      // Next excluye del prerender `revalidate` 0, `expire` < 5 min y `stale` < 30 s.
      const valid =
        revalidate >= 1 &&
        expire >= 300 &&
        stale >= 30 &&
        expire > revalidate &&
        // Ninguna copia se revalida después de la medianoche…
        revalidate <= untilMidnight &&
        // …y un precio vencido se ve como máximo 5 minutos después (ADR-0006).
        expire - untilMidnight <= 300;
      if (!valid) violations.push(`${second}s: ${JSON.stringify({ stale, revalidate, expire })}`);
    }
    expect(violations).toEqual([]);
  });
});
