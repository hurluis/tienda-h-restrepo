import { describe, expect, it } from "vitest";

import type { CatalogSeoSnapshotDto } from "@/modules/catalog";
import { indexCategories, toSeoProductDto } from "@/modules/catalog/application/mappers";
import { aCategory, aProduct, slug } from "@/modules/catalog/testing/product-builder";
import { STORE } from "@/shared/config/store";
import { calendarDate } from "@/shared/kernel";

import {
  buildLlms,
  buildLlmsFull,
  buildRobots,
  buildSitemap,
  buildSitemapXml,
  escapeXml,
  markdownText,
  SEARCH_CRAWLERS,
} from "./seo-feeds";

const SITE = "https://tienda.test";
const snapshot: CatalogSeoSnapshotDto = {
  asOf: "2026-11-14",
  categories: [
    { slug: "multifuncionales", name: "Multifuncionales", productCount: 2, imageSrc: null },
    { slug: "vacia", name: "Vacía", productCount: 0, imageSrc: null },
  ],
  products: [
    toSeoProductDto(
      aProduct({ createdOn: calendarDate("2026-09-01") }),
      indexCategories([aCategory()]),
      calendarDate("2026-11-14"),
    ),
    toSeoProductDto(
      aProduct({
        slug: slug("otra-variante"),
        status: "sold_out",
        createdOn: calendarDate("2026-10-03"),
      }),
      indexCategories([aCategory()]),
      calendarDate("2026-11-14"),
    ),
  ],
};

describe("sitemap", () => {
  it("serializa URLs e imágenes con caracteres reservados sin perder fechas ni prioridades", () => {
    expect(escapeXml(`&<>"'`)).toBe("&amp;&lt;&gt;&quot;&apos;");
    const updated = {
      ...snapshot,
      products: snapshot.products.map((product) => ({
        ...product,
        updatedOn: "2026-11-25",
        images: [{ src: `/foto?uno=1&dos='dos'`, alt: "Foto" }],
      })),
    };
    const xml = buildSitemapXml(updated, SITE);
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
    expect(xml).toContain("<lastmod>2026-11-25</lastmod>");
    expect(xml).toContain("<changefreq>weekly</changefreq>");
    expect(xml).toContain("<priority>0.8</priority>");
    expect(xml).toContain(
      "<image:loc>https://tienda.test/foto?uno=1&amp;dos=%27dos%27</image:loc>",
    );
    expect(
      buildSitemap(updated, SITE).find((entry) => entry.url.endsWith("/catalogo/multifuncionales"))
        ?.lastModified,
    ).toBe("2026-11-25");
    expect(
      buildSitemap({ ...snapshot, products: [] }, SITE).some((entry) =>
        entry.url.endsWith("/equipos-reacondicionados"),
      ),
    ).toBe(false);
  });
  it("incluye variantes, imágenes absolutas y fechas reales; omite categorías vacías y superficies privadas", () => {
    const entries = buildSitemap(snapshot, SITE);
    expect(
      entries.find((entry) => entry.url.endsWith("/catalogo/multifuncionales"))?.lastModified,
    ).toBe("2026-10-03");
    expect(entries.find((entry) => entry.url.endsWith("/producto/otra-variante"))).toMatchObject({
      lastModified: "2026-10-03",
      images: [`${SITE}${snapshot.products[1]!.image.src}`],
    });
    expect(entries.some((entry) => entry.url.endsWith("/preguntas-frecuentes"))).toBe(true);
    expect(entries.some((entry) => /vacia|carrito|trastienda|\?/.test(entry.url))).toBe(false);
    expect(
      buildSitemap({ ...snapshot, products: [] }, SITE).filter((entry) =>
        entry.url.includes("/catalogo/"),
      ),
    ).toEqual([]);
  });
});

describe("robots", () => {
  it("permite búsqueda e IA explícitamente, y repite las exclusiones para todos los agentes", async () => {
    const result = buildRobots(SITE);
    expect(result).toEqual(buildRobots(SITE));
    expect(result.sitemap).toBe(`${SITE}/sitemap.xml`);
    expect(result.rules).toEqual([
      { userAgent: "*", allow: "/" },
      {
        userAgent: [...SEARCH_CRAWLERS],
        allow: "/",
      },
    ]);
    expect(JSON.stringify(result)).not.toContain("trastienda");
  });
});

describe("archivos para IA", () => {
  it("llms.txt identifica la tienda y enlaza categorías, contacto y condiciones reales", () => {
    const text = buildLlms(snapshot, SITE);
    for (const value of [
      STORE.name,
      STORE.address,
      STORE.phoneDisplay,
      STORE.email,
      STORE.hours,
      STORE.instagramUrl,
    ])
      expect(text).toContain(value);
    expect(text).toContain("## Categorías");
    expect(text).toContain("Sin productos publicados");
    expect(text).toContain(`${SITE}/llms-full.txt`);
    expect(text).toContain("Equipo usado traído de otro país");
  });

  it("llms-full exporta todas las fichas, agotados, especificaciones y precio fechado con IVA", () => {
    const withOffer = {
      ...snapshot,
      products: snapshot.products.map((product, index) =>
        index === 0
          ? { ...product, price: { ...product.price, offerEndsOn: "2026-11-30" } }
          : product,
      ),
    };
    const text = buildLlmsFull(withOffer, SITE);
    for (const product of snapshot.products)
      expect(text).toContain(`${SITE}/producto/${product.slug}`);
    expect(text).toContain("Fecha: 2026-11-14");
    expect(text).toContain("Precio con IVA:");
    expect(text).toContain("Agotado");
    expect(text).toContain("Disponible");
    expect(text).toContain("Oferta vigente hasta: 2026-11-30");
    expect(text).toContain("Velocidad: 45 ppm");
    expect(text).not.toContain("## Vacía");
  });

  it("escapa HTML y sintaxis Markdown del catálogo sin crear enlaces ajenos", () => {
    expect(markdownText("  <script>\n[texto](https://ajeno.test) & * ")).toBe(
      "&lt;script&gt; \\[texto\\]\\(https://ajeno.test\\) &amp; \\*",
    );
  });
});
