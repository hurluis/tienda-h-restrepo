import { getCatalogSeoSnapshot } from "@/server/catalog-queries";
import { buildSitemapXml } from "@/server/seo-feeds";
import { siteUrl } from "@/server/site";

export async function GET() {
  return new Response(buildSitemapXml(await getCatalogSeoSnapshot(), siteUrl()), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
