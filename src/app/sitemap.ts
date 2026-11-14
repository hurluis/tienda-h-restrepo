import { getCatalogSeoSnapshot } from "@/server/catalog-queries";
import { buildSitemap } from "@/server/seo-feeds";
import { siteUrl } from "@/server/site";

export default async function sitemap() {
  return buildSitemap(await getCatalogSeoSnapshot(), siteUrl());
}
