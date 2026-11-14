import { buildRobots } from "@/server/seo-feeds";
import { siteUrl } from "@/server/site";

/** La ruta del panel no se menciona: lleva su propio noindex. */
export default function robots() {
  return buildRobots(siteUrl());
}
