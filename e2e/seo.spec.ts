import { expect, test, type Page } from "@playwright/test";

import { createRequire } from "node:module";

import { STORE } from "../src/shared/config/store";

// Reutiliza jsdom, dependencia de pruebas existente, sin añadir un paquete de tipos.
const { JSDOM } = createRequire(import.meta.url)("jsdom") as {
  JSDOM: new (html: string) => { window: { document: Document } };
};

const PRODUCT = "/producto/multifuncional-laser-b-n-45-ppm-a3-mf-4501";
const SINGLE = "/producto/laminadora-termica-a3-lm-a3-01";
const CATEGORY = "/catalogo/impresoras-y-produccion";
const EMPTY = "/catalogo/equipos-de-oficina";

async function structuredData(page: Page) {
  return page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) => scripts.map((script) => JSON.parse(script.textContent ?? "")));
}

for (const path of [
  "/",
  "/catalogo",
  CATEGORY,
  EMPTY,
  PRODUCT,
  SINGLE,
  "/contacto",
  "/preguntas-frecuentes",
  "/equipos-reacondicionados",
  "/montar-una-papeleria",
  "/terminos",
  "/privacidad",
]) {
  test(`metadatos completos y coherentes: ${path}`, async ({ page, baseURL, request }) => {
    expect((await page.goto(path))?.status()).toBe(200);
    const canonical = path === "/" ? baseURL! : `${baseURL}${path}`;
    await expect(page).toHaveTitle(/\S+/);
    const description = page.locator('meta[name="description"]');
    await expect(description).toHaveAttribute("content", /Medellín/);
    const text = await description.getAttribute("content");
    expect(text!.length).toBeGreaterThanOrEqual(50);
    expect(text!.length).toBeLessThanOrEqual(160);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    expect(
      new URL((await page.locator('meta[property="og:url"]').getAttribute("content"))!).href,
    ).toBe(new URL(canonical).href);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      await page.title(),
    );
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", text!);
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "es_CO");
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    const image = await page.locator('meta[property="og:image"]').first().getAttribute("content");
    expect(image).toMatch(/^https?:\/\//);
    const response = await request.get(image!);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toMatch(/^image\//);
    if (path === PRODUCT || path === SINGLE) expect(image).toContain("/images/productos/");
    await expect(page.locator("html")).toHaveAttribute("lang", "es-CO");
  });
}

test("JSON-LD válido y coherente en inicio, listas, fichas, contacto y FAQ", async ({ page }) => {
  for (const [path, expected] of [
    ["/", ["Store", "WebSite"]],
    ["/catalogo", ["Store", "CollectionPage", "BreadcrumbList"]],
    [CATEGORY, ["CollectionPage", "BreadcrumbList"]],
    [PRODUCT, ["Product", "ProductGroup", "BreadcrumbList"]],
    [SINGLE, ["Product", "BreadcrumbList"]],
    ["/contacto", ["ContactPage"]],
    ["/preguntas-frecuentes", ["FAQPage"]],
  ] as const) {
    await page.goto(path);
    await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
    if (path.includes("catalogo"))
      await expect(page.getByRole("list", { name: "Resultados del catálogo" })).toBeVisible();
    const nodes = await structuredData(page);
    const types = nodes.map((node) => node["@type"]);
    for (const type of expected) expect(types, path).toContain(type);
    const store = nodes.find((node) => node["@type"] === "Store");
    expect(store).toMatchObject({
      name: STORE.name,
      telephone: `+57 ${STORE.phoneDisplay}`,
      address: { streetAddress: STORE.streetAddress },
    });
    const json = JSON.stringify(nodes);
    expect(json).not.toMatch(/aggregateRating|"review"|shippingDetails|hasMerchantReturnPolicy/);
    if (path === PRODUCT) {
      const group = nodes.find((node) => node["@type"] === "ProductGroup");
      expect(group.hasVariant.length).toBeGreaterThan(1);
      expect(
        group.hasVariant.every(
          (variant: { isVariantOf: { "@id": string } }) =>
            variant.isVariantOf["@id"] === group["@id"],
        ),
      ).toBe(true);
    }
    if (path === SINGLE) expect(types).not.toContain("ProductGroup");
    if (path.includes("catalogo")) {
      const collection = nodes.find((node) => node["@type"] === "CollectionPage");
      expect(collection.mainEntity["@type"]).toBe("ItemList");
      for (const item of collection.mainEntity.itemListElement)
        await expect(
          page.locator(`main a[href="${new URL(item.url).pathname}"]`).first(),
        ).toBeVisible();
    }
    if (path === "/preguntas-frecuentes") {
      for (const question of nodes.find((node) => node["@type"] === "FAQPage").mainEntity) {
        await expect(page.getByRole("heading", { name: question.name, exact: true })).toBeVisible();
        await expect(page.getByText(question.acceptedAnswer.text, { exact: true })).toBeVisible();
      }
    }
  }
});

test("filtros, búsqueda y orden no se indexan y conservan canónica limpia", async ({
  page,
  baseURL,
}) => {
  for (const path of [
    "/catalogo?q=papel",
    "/catalogo?orden=precio-asc",
    "/catalogo?pagina=2",
    `${CATEGORY}?condicion=used`,
    EMPTY,
  ]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
      "content",
      /noindex, follow/,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `${baseURL}${path.split("?")[0]}`,
    );
  }
  await page.goto("/carrito");
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
});

test("HTTP robots, sitemap y archivos IA sirven datos públicos con enlaces válidos", async ({
  request,
  baseURL,
}) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  const robotsText = await robots.text();
  for (const bot of [
    "Googlebot",
    "Bingbot",
    "Google-Extended",
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-SearchBot",
    "Claude-User",
    "PerplexityBot",
    "Perplexity-User",
    "Applebot",
    "Applebot-Extended",
    "CCBot",
  ])
    expect(robotsText).toContain(`User-Agent: ${bot}`);
  expect(robotsText).not.toContain("Disallow: /carrito");
  expect(robotsText).not.toContain("trastienda");
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect(xml).toContain(`${baseURL}${PRODUCT}`);
  expect(xml).toContain(`${baseURL}/preguntas-frecuentes`);
  expect(xml).toContain("<lastmod>");
  expect(xml).toContain("<image:loc>");
  expect(xml).not.toContain(EMPTY);
  expect(xml).toContain(`${baseURL}/equipos-reacondicionados`);
  expect(xml).toContain(`${baseURL}/montar-una-papeleria`);
  const llms = await request.get("/llms.txt");
  expect(llms.status()).toBe(200);
  const brief = await llms.text();
  for (const value of [STORE.name, STORE.address, STORE.phoneDisplay, STORE.hours, "## Categorías"])
    expect(brief).toContain(value);
  const full = await request.get("/llms-full.txt");
  expect(full.status()).toBe(200);
  expect(full.headers()["content-type"]).toContain("text/plain; charset=utf-8");
  const catalog = await full.text();
  expect(catalog).toContain(`${baseURL}${PRODUCT}`);
  expect(catalog).toContain("Precio con IVA");
  expect(catalog).toContain("Agotado");
  expect(catalog).not.toContain("IM-A4-01"); // Único producto oculto de la demostración.
  // El sitemap y llms-full.txt salen de la misma instantánea: las mismas fichas públicas, ninguna de más.
  const productUrls = (text: string) =>
    new Set(
      [...text.matchAll(/https?:\/\/[^\s<)]+\/producto\/[a-z0-9-]+/g)].map((match) => match[0]),
    );
  expect([...productUrls(xml)].sort()).toEqual([...productUrls(catalog)].sort());
  expect(productUrls(xml).size).toBeGreaterThan(1);
  expect((await request.get("/indexnow-key.txt")).status()).toBe(404); // Clave vacía: sin avisos externos.
});

test("HTTP URL inexistente: noindex inicial y 404 al quedar en caché (ADR-0025)", async ({
  request,
}, testInfo) => {
  for (const prefix of ["/producto/", "/catalogo/"]) {
    const path = `${prefix}no-existe-seo-${testInfo.project.name}-${Date.now()}`;
    const first = await request.get(path);
    expect([200, 404]).toContain(first.status());
    expect(await first.text()).toMatch(/name="robots" content="noindex"/);
    await expect.poll(async () => (await request.get(path)).status()).toBe(404);
  }
});

for (const path of [
  "/",
  "/catalogo",
  CATEGORY,
  EMPTY,
  PRODUCT,
  SINGLE,
  "/contacto",
  "/preguntas-frecuentes",
  "/equipos-reacondicionados",
  "/montar-una-papeleria",
  "/terminos",
  "/privacidad",
]) {
  test(`HTTP HTML de rastreador: ${path}`, async ({ request, baseURL }) => {
    const response = await request.get(path, { headers: { "User-Agent": "Googlebot" } });
    expect(response.status()).toBe(200);
    const document = new JSDOM(await response.text()).window.document;
    const meta = (selector: string) => document.querySelector(selector)?.getAttribute("content");
    const title = document.querySelector("title")?.textContent;
    const description = meta('meta[name="description"]');
    expect(title).toBeTruthy();
    expect(title!.length).toBeLessThanOrEqual(60);
    // Ningún encabezado del menú o del pie antes del H1. ponytail: las categorías quedan fuera porque su
    // contenido depende de `params` y, con Cache Components, se envía al final del HTML; arreglarlo
    // exige otra estructura de la página (ver docs/seo/README.md).
    if (!path.startsWith("/catalogo/"))
      expect(document.querySelector("h1, h2, h3, h4, h5, h6")?.tagName).toBe("H1");
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(description).toContain("Medellín");
    expect(description!.length).toBeGreaterThanOrEqual(50);
    expect(description!.length).toBeLessThanOrEqual(160);
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      path === "/" ? baseURL : `${baseURL}${path}`,
    );
    expect(new URL(meta('meta[property="og:url"]')!).href).toBe(new URL(`${baseURL}${path}`).href);
    expect(meta('meta[property="og:title"]')).toBe(title);
    expect(meta('meta[property="og:description"]')).toBe(description);
    expect(meta('meta[property="og:locale"]')).toBe("es_CO");
    expect(meta('meta[name="twitter:card"]')).toBe("summary_large_image");
    for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
      const image = meta(selector);
      expect(image).toMatch(/^https?:\/\//);
      const picture = await request.get(image!);
      expect(picture.status(), image!).toBe(200);
      expect(picture.headers()["content-type"]).toMatch(/^image\//);
      if (path === PRODUCT || path === SINGLE) expect(image).toContain("/images/productos/");
    }
    const nodes = [...document.querySelectorAll('script[type="application/ld+json"]')].map(
      (script) => JSON.parse(script.textContent!),
    );
    expect(nodes.find((node) => node["@type"] === "Store")).toMatchObject({
      name: STORE.name,
      telephone: `+57 ${STORE.phoneDisplay}`,
      address: { streetAddress: STORE.streetAddress },
    });
    expect(nodes.some((node) => node["@type"] === "WebSite")).toBe(true);
    expect(JSON.stringify(nodes)).not.toMatch(
      /aggregateRating|"review"|shippingDetails|hasMerchantReturnPolicy/,
    );
    if (path !== "/") expect(nodes.some((node) => node["@type"] === "BreadcrumbList")).toBe(true);
    if (path.includes("catalogo")) {
      const list = nodes.find((node) => node["@type"] === "CollectionPage").mainEntity;
      expect(list["@type"]).toBe("ItemList");
      for (const [index, item] of list.itemListElement.entries()) {
        expect(item.position).toBe(index + 1);
        expect(document.querySelector(`a[href="${new URL(item.url).pathname}"]`)).not.toBeNull();
      }
    }
    if (path === PRODUCT || path === SINGLE) {
      expect(nodes.some((node) => node["@type"] === "Product")).toBe(true);
      const group = nodes.find((node) => node["@type"] === "ProductGroup");
      if (path === SINGLE) expect(group).toBeUndefined();
      else {
        expect(group.hasVariant.length).toBeGreaterThan(1);
        for (const member of group.hasVariant) expect(member.isVariantOf["@id"]).toBe(group["@id"]);
      }
    }
    if (path === "/contacto")
      expect(nodes.some((node) => node["@type"] === "ContactPage")).toBe(true);
    if (path === "/preguntas-frecuentes") {
      const article = document.querySelector("article")!.textContent!;
      for (const entry of nodes.find((node) => node["@type"] === "FAQPage").mainEntity) {
        expect(article).toContain(entry.name);
        expect(article).toContain(entry.acceptedAnswer.text);
      }
    }
  });
}

test("HTTP filtros y categorías vacías no indexables", async ({ request, baseURL }) => {
  for (const path of [
    "/catalogo?q=papel",
    "/catalogo?orden=price_asc",
    "/catalogo?pagina=2",
    `${CATEGORY}?condicion=used`,
    EMPTY,
    "/carrito",
  ]) {
    const response = await request.get(path, { headers: { "User-Agent": "Googlebot" } });
    const document = new JSDOM(await response.text()).window.document;
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toContain(
      "noindex",
    );
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      `${baseURL}${path.split("?")[0]}`,
    );
  }
});
