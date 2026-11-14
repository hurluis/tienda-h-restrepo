import { getCatalogSeoSnapshot } from "@/server/catalog-queries";
import { buildLlmsFull } from "@/server/seo-feeds";
import { siteUrl } from "@/server/site";

export async function GET() {
  return new Response(buildLlmsFull(await getCatalogSeoSnapshot(), siteUrl()), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
