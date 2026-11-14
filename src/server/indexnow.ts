import "server-only";

import { after } from "next/server";

import { absoluteUrl, routes } from "@/shared/config/routes";
import { serverEnv } from "@/shared/infrastructure/env";

import { listCategories, listPublicProductSlugs } from "./catalog-queries";

const ENDPOINT = "https://api.indexnow.org/indexnow";
const BATCH_SIZE = 10_000;
const TIMEOUT_MS = 3_000;

/** La clave es pública por el protocolo; la ruta no revela ninguna otra variable del servidor. */
export function indexNowKeyResponse(): Response {
  const key = serverEnv().indexNowKey;
  return new Response(key ?? "No encontrado", {
    status: key === null ? 404 : 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

interface IndexNowSubmission {
  readonly siteUrl: string;
  readonly key: string | null;
  readonly paths: readonly string[];
}

/** Aviso de mejor esfuerzo: ni una respuesta de error ni un corte de red sale hacia el panel. */
export async function submitIndexNow({ siteUrl, key, paths }: IndexNowSubmission): Promise<void> {
  if (key === null || paths.length === 0) return;
  try {
    const urls = [...new Set(paths.map((path) => absoluteUrl(siteUrl, path)))];
    const signal = AbortSignal.timeout(TIMEOUT_MS);
    for (let start = 0; start < urls.length; start += BATCH_SIZE) {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({
          host: new URL(siteUrl).host,
          key,
          keyLocation: absoluteUrl(siteUrl, routes.indexNowKey()),
          urlList: urls.slice(start, start + BATCH_SIZE),
        }),
        signal,
      });
      if (!response.ok) console.error("IndexNow rechazó el aviso", { status: response.status });
    }
  } catch {
    // No registrar el error completo: puede contener la clave o la respuesta del servicio.
    console.error("No se pudo enviar el aviso a IndexNow (red o tiempo límite)");
  }
}

/**
 * No hace lecturas ni peticiones de red antes de responder. El slug editado se conserva aunque el
 * producto se acabe de ocultar; las URL no cambian al editar y borrar un grupo no borra sus productos.
 * ponytail: se avisa todo el catálogo público, hasta unos miles de productos, para cubrir también
 * grupos, relacionados y categorías que quedan vacías. Si crece, emitir eventos con las URL afectadas.
 */
export function scheduleIndexNow(changedSlugs: readonly string[] = []): void {
  try {
    const { indexNowKey: key, NEXT_PUBLIC_SITE_URL: siteUrl } = serverEnv();
    if (key === null) return;
    after(async () => {
      try {
        const [slugs, categories] = await Promise.all([listPublicProductSlugs(), listCategories()]);
        await submitIndexNow({
          key,
          siteUrl,
          paths: [
            routes.home(),
            routes.catalog(),
            ...categories.map((category) => routes.category(category.slug)),
            ...[...slugs, ...changedSlugs].map((slug) => routes.product(slug)),
          ],
        });
      } catch {
        console.error("No se pudieron preparar las URL para IndexNow");
      }
    });
  } catch {
    console.error("No se pudo programar el aviso a IndexNow");
  }
}
