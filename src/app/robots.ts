import type { MetadataRoute } from "next";

import { siteAbsoluteUrl } from "@/server/site";

/** La ruta del panel no se menciona aquí a propósito (sección 3.1, punto 7): lleva noindex propio. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: siteAbsoluteUrl("/sitemap.xml"),
  };
}
