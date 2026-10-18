import { secondsUntilBusinessMidnight } from "@/shared/kernel";

export interface CacheLifetime {
  readonly stale: number;
  readonly revalidate: number;
  readonly expire: number;
}

const THIRTY_SECONDS = 30;
const FIVE_MINUTES = 300;
const FIFTEEN_MINUTES = 900;
const ONE_HOUR = 3_600;

/**
 * Vida en caché del catálogo (ADR-0006).
 *
 * Los precios dependen del día: las ofertas vencen a medianoche en Colombia. Por eso la copia en caché
 * se revalida a más tardar a medianoche (`revalidate` nunca pasa de ese momento) y, en horas normales,
 * cada 15 minutos.
 *
 * Next.js deja por fuera del prerender cualquier caché con `expire` menor a 5 minutos o `revalidate` 0, y
 * eso rompe el armazón estático de las páginas. Por eso `expire` tiene un piso de 5 minutos: un precio
 * vencido puede mostrarse como máximo 5 minutos después de medianoche. El cobro nunca usa la caché:
 * el pedido recalcula el precio en el servidor (ADR-0012).
 */
export function catalogCacheLifetime(now: Date): CacheLifetime {
  const untilMidnight = secondsUntilBusinessMidnight(now);
  const revalidate = Math.min(FIFTEEN_MINUTES, untilMidnight);
  return {
    stale: Math.max(THIRTY_SECONDS, Math.min(FIVE_MINUTES, untilMidnight)),
    revalidate,
    expire: Math.max(FIVE_MINUTES, Math.min(ONE_HOUR, untilMidnight), revalidate + 1),
  };
}

/**
 * Etiqueta de todo lo que se cachea del catálogo. Cuando el panel guarde cambios, sus Server Actions
 * llamarán `updateTag(CATALOG_CACHE_TAG)` para que la siguiente visita ya vea el cambio (por ejemplo,
 * una pieza única recién agotada). `revalidateTag` serviría una copia vieja una vez más.
 */
export const CATALOG_CACHE_TAG = "catalog";
