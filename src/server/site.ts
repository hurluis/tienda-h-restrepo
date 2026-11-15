import "server-only";

import { cacheLife } from "next/cache";

import { absoluteUrl } from "@/shared/config/routes";
import { serverEnv } from "@/shared/infrastructure/env";
import { businessDateOf } from "@/shared/kernel";

import { catalogCacheLifetime } from "./cache-lifetime";

/** URL pública del sitio para metadatos, sitemap y datos estructurados. La capa web no lee el entorno. */
export const siteUrl = (): string => serverEnv().NEXT_PUBLIC_SITE_URL;

/** Analytics y verificación de buscadores; cada valor es `null` si no está configurado. */
export const searchServices = () => serverEnv().searchServices;

export const siteAbsoluteUrl = (path: string): string => absoluteUrl(siteUrl(), path);

/** Año del aviso de derechos del pie, en hora de Colombia. La caché vence a medianoche, como el catálogo. */
export async function copyrightYear(): Promise<number> {
  "use cache";
  cacheLife(catalogCacheLifetime(new Date()));
  return Number(businessDateOf(new Date()).slice(0, 4));
}
