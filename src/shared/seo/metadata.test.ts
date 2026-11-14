import { describe, expect, it } from "vitest";

import { hasSearchParameters, pageMetadata, staticPageMetadata, truncateWords } from "./metadata";

const SITE = "https://tienda.test";

describe("metadatos públicos", () => {
  it("mantiene título, descripción, URL e imagen coherentes entre buscadores y redes", () => {
    const metadata = pageMetadata({
      siteUrl: SITE,
      path: "/ejemplo",
      title: "Ejemplo en Medellín",
      description: "Descripción verificable.",
      image: "https://cdn.test/foto.webp",
      imageAlt: "Producto de frente",
      index: false,
    });
    expect(metadata).toMatchObject({
      title: { absolute: "Ejemplo en Medellín" },
      description: "Descripción verificable.",
      alternates: { canonical: `${SITE}/ejemplo` },
      robots: { index: false, follow: true },
      openGraph: {
        title: "Ejemplo en Medellín",
        description: "Descripción verificable.",
        url: `${SITE}/ejemplo`,
        locale: "es_CO",
        images: [{ url: "https://cdn.test/foto.webp", alt: "Producto de frente" }],
      },
      twitter: { card: "summary_large_image", images: [{ url: "https://cdn.test/foto.webp" }] },
    });
  });

  it("las páginas estables tienen metadatos únicos, locales y de largo útil", () => {
    const pages = ["home", "catalog", "contact", "terms", "privacy", "faq"] as const;
    const metadata = pages.map((page) => staticPageMetadata(page, SITE));
    expect(new Set(metadata.map((item) => item.description)).size).toBe(pages.length);
    expect(new Set(metadata.map((item) => JSON.stringify(item.title))).size).toBe(pages.length);
    for (const item of metadata) {
      expect(item.description).toContain("Medellín");
      expect(item.description!.length).toBeGreaterThanOrEqual(120);
      expect(item.description!.length).toBeLessThanOrEqual(160);
      expect(item.title).toHaveProperty("absolute");
      expect((item.title as { absolute: string }).absolute.length).toBeLessThanOrEqual(60);
      expect(item.robots).toEqual({ index: true, follow: true });
      expect(item.twitter).toMatchObject({ card: "summary_large_image" });
    }
    expect(staticPageMetadata("catalog", SITE, false).robots).toEqual({
      index: false,
      follow: true,
    });
  });

  it("cualquier consulta deja de ser la página limpia, incluso vacía o desconocida", () => {
    expect(hasSearchParameters({})).toBe(false);
    for (const params of [
      { q: "impresora" },
      { orden: "precio" },
      { pagina: "2" },
      { oferta: "" },
      { x: ["a", "b"] },
    ]) {
      expect(hasSearchParameters(params)).toBe(true);
    }
  });
});

describe("truncateWords", () => {
  it("normaliza espacios y no corta la última palabra", () => {
    expect(truncateWords("  Tóner\n  Ricoh ", 30)).toBe("Tóner Ricoh");
    expect(truncateWords("Tóner negro para impresora", 17)).toBe("Tóner negro para…");
    expect(truncateWords("Papel. Más información", 10)).toBe("Papel…");
    expect(truncateWords("Extraordinario", 4)).toBe("");
  });
});
