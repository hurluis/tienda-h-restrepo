import { expect, type Page, test as base } from "@playwright/test";

import {
  CURRENT_LEGAL_VERSIONS,
  LEGAL_CONSENT_COOKIE,
  legalConsentValue,
} from "../src/app/(store)/_components/legal-consent-cookie";

/*
 * Pruebas de humo: recorren la tienda como un cliente, sobre la compilación de producción.
 * Validan que las capas estén bien conectadas (rutas → caché → casos de uso → adaptadores).
 * Usan el catálogo de ejemplo en memoria (sin DATABASE_URL), cuyas fechas son relativas a hoy.
 */

/**
 * Por defecto la persona ya aceptó los Términos y la Política (cookie con las versiones vigentes), para
 * que el aviso de entrada no tape lo que prueba cada recorrido. Las pruebas del aviso lo desactivan.
 */
const test = base.extend<{ legalConsent: boolean }>({
  legalConsent: [true, { option: true }],
  // El segundo argumento es el `use` de Playwright; otro nombre evita confundirlo con un hook de React.
  context: async ({ context, legalConsent, baseURL }, provide) => {
    if (legalConsent) {
      await context.addCookies([
        {
          name: LEGAL_CONSENT_COOKIE,
          value: legalConsentValue(CURRENT_LEGAL_VERSIONS),
          url: baseURL ?? "",
        },
      ]);
    }
    await provide(context);
  },
});

const results = (page: Page) => page.getByRole("list", { name: "Resultados del catálogo" });
const buyBox = (page: Page) => page.getByRole("complementary", { name: "Comprar" });
/** Contador del carrito visible en el encabezado (en celular y en escritorio está en sitios distintos). */
const cartCount = (page: Page, units: number) =>
  page
    .getByRole("banner")
    .getByText(`${units} ${units === 1 ? "unidad" : "unidades"}`)
    .filter({ visible: true });

// Ninguna página debe registrar errores en la consola del navegador, salvo los que una prueba espere.
const consoleErrors = new WeakMap<Page, string[]>();
const expectedConsoleErrors = new WeakMap<Page, RegExp>();
const expectConsoleError = (page: Page, pattern: RegExp) =>
  expectedConsoleErrors.set(page, pattern);

test.beforeEach(({ page }) => {
  const errors: string[] = [];
  consoleErrors.set(page, errors);
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
});

test.afterEach(({ page }) => {
  const expected = expectedConsoleErrors.get(page);
  const unexpected = (consoleErrors.get(page) ?? []).filter((error) => !expected?.test(error));
  expect(unexpected, "errores en la consola del navegador").toEqual([]);
});

async function openProduct(page: Page, reference: string, name: RegExp) {
  await page.goto(`/catalogo?q=${reference}`);
  await page
    .getByRole("list", { name: "Resultados del catálogo" })
    .getByRole("link", { name })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(name);
}

test("el inicio muestra el destacado como producto, no como ventana emergente (C16, 2.4)", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Fotocopiadoras e impresoras en Medellín",
  );
  const featured = page.getByRole("article").filter({ hasText: "Destacado" }).first();
  await expect(featured.getByRole("button", { name: "Pedir por WhatsApp" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Ofertas vigentes" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Recién llegados" })).toBeVisible();
});

test("el catálogo filtra por condición desde la URL", async ({ page }) => {
  await page.goto("/catalogo?condicion=used");
  const results = page.getByRole("list", { name: "Resultados del catálogo" });
  await expect(results.getByRole("listitem").first()).toBeVisible();
  const badges = await results.getByText(/^(Nuevo|Como nuevo|Segunda mano)$/).allTextContents();
  expect(new Set(badges)).toEqual(new Set(["Segunda mano"]));
  await expect(
    page.getByRole("main").getByRole("link", { name: "Segunda mano", exact: true }),
  ).toHaveAttribute("aria-current", "true");
});

test("'En oferta' solo muestra productos con descuento (C17, C20)", async ({ page }) => {
  await page.goto("/catalogo?oferta=1");
  const cards = page.getByRole("list", { name: "Resultados del catálogo" }).getByRole("article");
  await expect(cards.first()).toBeVisible();
  for (const card of await cards.all()) {
    await expect(card.getByText(/^-\d+ %$/)).toBeVisible();
    await expect(card.getByLabel(/Precio anterior/)).toBeVisible();
  }
});

test("cada categoría tiene su página indexable (N2)", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: /Impresoras/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/catalogo\/impresoras$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Impresoras en Medellín");
  await expect(page).toHaveTitle(/Impresoras en Medellín/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/catalogo\/impresoras$/,
  );
});

test("la búsqueda del encabezado lleva al catálogo con resultados", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("searchbox", { name: "Buscar en la tienda" });
  await search.fill("toner");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/catalogo\?q=toner/);
  await expect(page.getByText('Resultados para "toner"')).toBeVisible();
  // Como en el prototipo, el buscador muestra la búsqueda actual.
  await expect(search).toHaveValue("toner");
});

test("pedir por WhatsApp abre el chat con el pedido y el precio aplicado (C5, C6, 2.3, 2.5)", async ({
  page,
}) => {
  let chatUrl = "";
  await page.route("https://wa.me/**", async (route) => {
    chatUrl = route.request().url();
    await route.fulfill({ status: 200, contentType: "text/html", body: "<p>WhatsApp</p>" });
  });

  await openProduct(page, "TN-401", /Tóner negro alto rendimiento/);
  await page.getByRole("button", { name: "Una unidad más" }).click();
  await expect(page.getByRole("group", { name: "Cantidad" })).toContainText("2");
  await page.getByRole("button", { name: "Pedir por WhatsApp" }).click();
  await expect.poll(() => chatUrl).toContain("https://wa.me/573000000000");

  const message = new URL(chatUrl).searchParams.get("text") ?? "";
  // Los pedidos no se guardan (ADR-0019): el mensaje no lleva número de pedido.
  expect(message).toMatch(
    /^Hola, vengo de la página web de .+ y quiero hacer este pedido:\n\n1\. /,
  );
  expect(message).not.toMatch(/P-\d{6}/);
  expect(message).toContain("Ref: TN-401 · Condición: Nuevo");
  expect(message).toContain("Cantidad: 2 · Precio: $ 245.700 c/u (oferta hasta el ");
  expect(message).toContain("antes $ 289.000) · Subtotal: $ 491.400");
  expect(message).toContain("Acepta financiamiento: No");
  expect(message).toContain("Total estimado: $ 491.400");
  expect(message).toMatch(/http:\/\/localhost:3100\/producto\/[a-z0-9-]+tn-401/);
});

test("una pieza única se pide sin selector de cantidad y muestra su estado (C14, C15)", async ({
  page,
}) => {
  await openProduct(page, "MF-4501-CN", /Multifuncional láser B\/\u2060?N 45 ppm A3/);
  await expect(page.getByText("Estado del equipo: Como nuevo")).toBeVisible();
  await expect(page.getByRole("group", { name: "Cantidad" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Pedir por WhatsApp" })).toBeVisible();
});

test("una pieza única vendida queda agotada y no se puede pedir (A4, C15)", async ({ page }) => {
  await openProduct(page, "MF-4501-SM", /Multifuncional láser B\/\u2060?N 45 ppm A3/);
  await expect(buyBox(page).getByRole("button", { name: "Pedir por WhatsApp" })).toHaveCount(0);
  await expect(buyBox(page).getByRole("button", { name: "Agregar al carrito" })).toHaveCount(0);
  await expect(buyBox(page).getByRole("link", { name: "Preguntar por WhatsApp" })).toBeVisible();
  const jsonLd = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').first().textContent()) ?? "{}",
  );
  expect(jsonLd.offers.availability).toBe("https://schema.org/SoldOut");
});

test("cada ficha y categoría está en el sitemap, y la ficha publica datos estructurados (N1)", async ({
  page,
  request,
}) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const productUrls = [...sitemap.matchAll(/<loc>([^<]+\/producto\/[^<]+)<\/loc>/g)].map(
    (match) => match[1],
  );
  expect(productUrls.length).toBeGreaterThanOrEqual(30);
  expect(sitemap).toContain("/catalogo/impresoras</loc>");
  expect(sitemap).toContain("/terminos</loc>");
  expect(sitemap).toContain("/privacidad</loc>");

  await page.goto(new URL(productUrls[0] ?? "", "http://localhost").pathname);
  const jsonLd = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').first().textContent()) ?? "{}",
  );
  expect(jsonLd).toMatchObject({ "@type": "Product", offers: { priceCurrency: "COP" } });
});

test("correcciones del cliente: sin conteo, sin 'Ocultar agotados', sin IVA junto al precio ni WhatsApp en las tarjetas (ADR-0016)", async ({
  page,
}) => {
  for (const path of ["/", "/catalogo"]) {
    await page.goto(path);
    // Tarjetas de las listas (no el producto destacado, que tiene su propio "Pedir por WhatsApp").
    const cards = page.getByRole("main").getByRole("listitem").getByRole("article");
    await expect(cards.first()).toBeVisible();
    await expect(page.getByText(/^\d+ productos?$/)).toHaveCount(0);
    await expect(page.getByText("Ocultar agotados")).toHaveCount(0);
    await expect(page.getByText("Precios con IVA incluido")).toHaveCount(0);
    await expect(page.getByText("Pedidos por WhatsApp")).toHaveCount(0);
    // Las tarjetas disponibles solo tienen "Agregar al carrito"; nada de cuadritos de WhatsApp.
    const available = cards.filter({ hasNot: page.getByText("Agotado") });
    await expect(available.locator('a[href*="wa.me"]')).toHaveCount(0);
    await expect(available.first().getByRole("button", { name: /Agregar/ })).toBeVisible();
  }
});

test("el botón flotante de WhatsApp y 'Volver arriba' están en la tienda (2.1)", async ({
  page,
}) => {
  await page.goto("/");
  const whatsapp = page.getByRole("link", { name: "Escríbenos por WhatsApp" });
  await expect(whatsapp).toHaveAttribute("href", /^https:\/\/wa\.me\/573000000000\?text=/);
  const toTop = page.getByRole("button", { name: "Volver arriba" });
  await expect(toTop).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, 1500));
  await expect(toTop).toBeVisible();
  await toTop.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

  // El carrito y contacto ya tienen su propio WhatsApp.
  for (const path of ["/carrito", "/contacto"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Escríbenos por WhatsApp" })).toHaveCount(0);
  }
});

test("los elementos del prototipo que el cliente no pidió quitar siguen ahí (ADR-0016)", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const year = await page.evaluate(() => new Date().getFullYear());
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: "Términos y condiciones" })).toHaveAttribute(
    "href",
    "/terminos",
  );
  await expect(footer.getByRole("link", { name: "Política de privacidad" })).toHaveAttribute(
    "href",
    "/privacidad",
  );
  await expect(footer.getByText(`© ${year} Jorge H. Restrepo`)).toBeVisible();
  // La única red social del negocio es Instagram (confirmado por el dueño).
  for (const area of [footer, page.getByRole("main")]) {
    await expect(area.getByRole("link", { name: "Instagram" })).toHaveAttribute(
      "href",
      "https://www.instagram.com/jorgehrestrepo_/",
    );
  }
  await expect(page.getByRole("link", { name: /Facebook|TikTok/ })).toHaveCount(0);
  if (isMobile) {
    // En la ficha, la barra fija con "Pedir" aparece mientras el botón principal no se ve.
    await page.goto("/producto/multifuncional-laser-b-n-45-ppm-a3-mf-4501");
    await expect(page.getByRole("button", { name: "Pedir", exact: true })).toBeVisible();
  } else {
    const header = page.getByRole("banner");
    await expect(header.getByRole("link", { name: /Cómo llegar/ })).toBeVisible();
    await expect(header.getByRole("link", { name: "Ofertas" })).toBeVisible();
    // En escritorio el carrito muestra "0", como en el prototipo.
    await expect(cartCount(page, 0)).toBeVisible();
  }
});

test("el carrito suma productos, respeta las piezas únicas y envía el pedido por WhatsApp (C7, C15)", async ({
  page,
}) => {
  let chatUrl = "";
  await page.route("https://wa.me/**", async (route) => {
    chatUrl = route.request().url();
    await route.fulfill({ status: 200, contentType: "text/html", body: "<p>WhatsApp</p>" });
  });

  await page.goto("/catalogo?q=TN-401");
  await results(page)
    .getByRole("button", { name: /Agregar/ })
    .click();
  await expect(page.getByRole("status").filter({ hasText: "Agregado al carrito" })).toBeVisible();
  await expect(cartCount(page, 1)).toBeVisible();

  await openProduct(page, "MF-4501-CN", /Multifuncional láser B\/\u2060?N 45 ppm A3/);
  await buyBox(page).getByRole("button", { name: "Agregar al carrito" }).click();
  await expect(cartCount(page, 2)).toBeVisible();
  // Como en el prototipo, la pieza única recién agregada deja el botón deshabilitado.
  await expect(buyBox(page).getByRole("button", { name: "Ya está en tu carrito" })).toBeDisabled();
  // La página no sabe qué hay en el carrito (está en caché): al volver, el servidor lo impide.
  await page.reload();
  await buyBox(page).getByRole("button", { name: "Agregar al carrito" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "pieza única y ya está en tu carrito" }),
  ).toBeVisible();

  await page.goto("/carrito");
  await expect(page.getByRole("heading", { level: 1, name: "Carrito" })).toBeVisible();
  await expect(page.getByText("2 productos", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Una unidad más de Tóner/ }).click();
  await expect(page.getByLabel(/Cantidad de Tóner/)).toHaveText("2");
  await expect(cartCount(page, 3)).toBeVisible();
  await expect(page.getByText("Total estimado")).toBeVisible();

  await page.getByRole("button", { name: "Enviar pedido por WhatsApp" }).click();
  await expect.poll(() => chatUrl).toContain("https://wa.me/573000000000");
  const message = new URL(chatUrl).searchParams.get("text") ?? "";
  expect(message).toContain("Ref: TN-401 · Condición: Nuevo");
  expect(message).toContain("Cantidad: 2 · Precio: $ 245.700 c/u");
  expect(message).toContain("Ref: MF-4501-CN · Condición: Como nuevo");

  await page.goto("/carrito");
  await page.getByRole("button", { name: /Quitar Tóner/ }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Producto quitado del carrito" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Quitar Multifuncional/ }).click();
  await expect(page.getByRole("heading", { name: "Tu carrito está vacío" })).toBeVisible();
});

test("con una cookie editada, el carrito solo pide lo disponible y dentro del máximo (C7, C15)", async ({
  page,
  context,
  baseURL,
}) => {
  let chatUrl = "";
  await page.route("https://wa.me/**", async (route) => {
    chatUrl = route.request().url();
    await route.fulfill({ status: 200, contentType: "text/html", body: "<p>WhatsApp</p>" });
  });
  const setCart = (lines: { productId: string; quantity: number }[]) =>
    context.addCookies([
      { name: "carrito", value: encodeURIComponent(JSON.stringify(lines)), url: baseURL ?? "" },
    ]);

  // TN-401 disponible, una pieza única con 5 unidades, otra ya vendida y un producto que no existe.
  await setCart([
    { productId: "tn-401", quantity: 1 },
    { productId: "mf-4501-cn", quantity: 5 },
    { productId: "mf-4501-sm", quantity: 1 },
    { productId: "no-existe", quantity: 2 },
  ]);
  await page.goto("/carrito");
  await expect(page.getByText("3 productos", { exact: true })).toBeVisible();
  await expect(page.getByText("Este producto se agotó y no se incluirá en el pedido.")).toHaveCount(
    1,
  );
  const summary = page.getByRole("complementary", { name: "Resumen del pedido" });
  await expect(summary).toContainText("1 x TN-401");
  await expect(summary).toContainText("1 x MF-4501-CN");
  await expect(summary).not.toContainText("MF-4501-SM");
  await expect(summary).toContainText("Total estimado$ 10.645.700");

  await summary.getByRole("button", { name: "Enviar pedido por WhatsApp" }).click();
  await expect.poll(() => chatUrl).toContain("https://wa.me/573000000000");
  const message = new URL(chatUrl).searchParams.get("text") ?? "";
  expect(message).toContain("Ref: TN-401");
  expect(message).toMatch(/Ref: MF-4501-CN · Condición: Como nuevo\n\s+Cantidad: 1 ·/);
  expect(message).not.toContain("MF-4501-SM");
  expect(message).toContain("Total estimado: $ 10.645.700");

  // Con solo el agotado no hay nada que pedir.
  await setCart([{ productId: "mf-4501-sm", quantity: 1 }]);
  await page.goto("/carrito");
  await expect(
    page.getByText("Este producto se agotó y no se incluirá en el pedido."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Enviar pedido por WhatsApp" })).toBeDisabled();
});

test("contacto: ubicación, redes y cotización por correo validada en el servidor (C8, C9, C10)", async ({
  page,
}) => {
  await page.goto("/contacto");
  await expect(page.getByRole("heading", { name: /Visita la tienda en Medellín/ })).toBeVisible();
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: "Cómo llegar", exact: true })).toHaveAttribute(
    "href",
    /google\.com\/maps/,
  );
  await expect(main.getByRole("link", { name: "Instagram" })).toHaveAttribute(
    "href",
    "https://www.instagram.com/jorgehrestrepo_/",
  );

  await page.getByLabel("Nombre completo").fill("Ana Gómez");
  await page.getByLabel("Celular").fill("12345");
  await page.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(page.getByText("Escribe un celular de 10 dígitos que empiece por 3.")).toBeVisible();
  await expect(
    page.getByText("Para enviar la solicitud, acepta los Términos y condiciones."),
  ).toBeVisible();
  await expect(page.getByText("Necesitamos tu autorización para responderte.")).toBeVisible();
  await expect(page.getByLabel("Nombre completo")).toHaveValue("Ana Gómez");

  // Dos casillas separadas, cada una con su documento en otra pestaña (Ley 1581 de 2012).
  for (const [name, href] of [
    [/Leer los Términos y condiciones/, "/terminos"],
    [/Leer la Política de privacidad/, "/privacidad"],
  ] as const) {
    const link = main.getByRole("link", { name });
    await expect(link).toHaveAttribute("href", href);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }

  // React reinicia el formulario tras cada envío: las aceptaciones y el producto no se pierden.
  const terms = page.getByLabel(/Acepto los Términos y condiciones/);
  const consent = page.getByLabel(/Autorizo el tratamiento/);
  const product = page.getByLabel(/Producto de interés/);
  await terms.check();
  await consent.check();
  await product.selectOption({ index: 1 });
  const reference = await product.inputValue();
  await page.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(page.getByText("Necesitamos tu autorización para responderte.")).toHaveCount(0);
  await expect(page.getByText("Escribe un celular de 10 dígitos que empiece por 3.")).toBeVisible();
  await expect(terms).toBeChecked();
  await expect(consent).toBeChecked();
  await expect(product).toHaveValue(reference);

  await page.getByLabel("Celular").fill("300 123 4567");
  await page.getByLabel("Correo electrónico").fill("ana@correo.com");
  await page.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Recibimos tu solicitud, Ana." }),
  ).toBeVisible();
});

test("ninguna página tiene enlace o botón para iniciar sesión (C11)", async ({ page }) => {
  for (const path of [
    "/",
    "/catalogo",
    "/catalogo/impresoras",
    "/producto/multifuncional-laser-b-n-45-ppm-a3-mf-4501",
    "/carrito",
    "/contacto",
    "/terminos",
    "/privacidad",
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeAttached();
    const login = /iniciar sesi[oó]n|ingresar|log ?in|mi cuenta/i;
    await expect(page.getByRole("link", { name: login })).toHaveCount(0);
    await expect(page.getByRole("button", { name: login })).toHaveCount(0);
  }
});

test("correcciones del cliente: las tarjetas de una misma fila miden lo mismo (ADR-0016)", async ({
  page,
}) => {
  for (const path of ["/", "/catalogo"]) {
    await page.goto(path);
    // Los resultados del catálogo llegan en streaming dentro de Suspense.
    await expect(page.getByRole("main").getByRole("article").first()).toBeVisible();
    const heightsPerRow = await page.evaluate(() => {
      const rows = new Map<number, Set<number>>();
      for (const cell of document.querySelectorAll("main ul:has(> li > article) > li")) {
        const box = cell.getBoundingClientRect();
        const top = Math.round(box.top);
        rows.set(top, (rows.get(top) ?? new Set()).add(Math.round(box.height)));
      }
      return [...rows.values()].map((heights) => heights.size);
    });
    expect(heightsPerRow.length, path).toBeGreaterThan(1);
    expect(new Set(heightsPerRow), path).toEqual(new Set([1]));
  }
});

test("las respuestas llevan encabezados de seguridad (ADR-0013)", async ({ request }) => {
  const response = await request.get("/");
  const headers = response.headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["content-security-policy"]).toContain("form-action 'self' https://wa.me");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("un producto inexistente muestra la página de no encontrado y no se indexa", async ({
  page,
  request,
}) => {
  // Un slug por proyecto: el primero que lo pide llena la caché ISR y cambia lo que ve el segundo.
  const path = `/producto/no-existe-${test.info().project.name}`;
  // El navegador registra el estado de error del propio documento: es lo esperado aquí.
  expectConsoleError(page, /status of 404/);
  await page.goto(path);
  await expect(page.getByRole("heading", { name: "No encontramos esta página" })).toBeVisible({
    timeout: 10_000,
  });
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  // La primera visita ya envió el armazón con 200 (ADR-0006); desde la segunda responde 404.
  expect((await request.get(path)).status()).toBe(404);
});

test.describe("celular", () => {
  test.use({ viewport: { width: 320, height: 700 } });

  test("a 320 px ningún elemento se sale de la pantalla", async ({ page }) => {
    // El carrito se revisa con un producto: vacío no muestra la lista ni el resumen.
    await page.goto("/catalogo?q=TN-401");
    await results(page)
      .getByRole("button", { name: /Agregar/ })
      .click();
    await expect(page.getByRole("status").filter({ hasText: "Agregado al carrito" })).toBeVisible();
    for (const path of [
      "/",
      "/catalogo?oferta=1",
      "/catalogo/impresoras",
      "/producto/multifuncional-laser-b-n-45-ppm-a3-mf-4501",
      "/carrito",
      "/contacto",
      "/terminos",
      "/privacidad",
    ]) {
      await page.goto(path);
      // overflow-x: clip oculta el desbordamiento, así que se mide cada elemento.
      const offenders = await page.evaluate(() =>
        [...document.querySelectorAll("body *")]
          .filter((element) => element.getBoundingClientRect().right > window.innerWidth + 1)
          // Las filas que se desplazan de lado (chips, carruseles, categorías) recortan su contenido.
          .filter((element) => {
            for (let parent = element.parentElement; parent; parent = parent.parentElement) {
              if (["auto", "scroll"].includes(getComputedStyle(parent).overflowX)) return false;
            }
            return true;
          })
          .map((element) => element.tagName + "." + element.className),
      );
      expect(offenders, path).toEqual([]);
    }
  });
});

test("los filtros del catálogo: panel lateral en escritorio y hoja inferior en celular (C4, C13, C20)", async ({
  page,
  isMobile,
}) => {
  await page.goto("/catalogo");
  if (isMobile) {
    await page.getByRole("button", { name: /^Filtros/ }).click();
    const sheet = page.getByRole("dialog", { name: "Filtros" });
    await sheet.getByRole("checkbox", { name: /Segunda mano/ }).check();
    await expect(page).toHaveURL(/condicion=used/);
    await expect(sheet.getByRole("checkbox", { name: /Segunda mano/ })).toBeChecked();
    // Una sola categoría tiene su página; la hoja sigue abierta, como en el prototipo.
    await sheet.getByRole("checkbox", { name: /Impresoras/ }).check();
    await expect(page).toHaveURL(/\/catalogo\/impresoras\?condicion=used$/);
    await expect(sheet.getByRole("checkbox", { name: /Impresoras/ })).toBeChecked();
    await sheet.getByRole("button", { name: /^Ver \d+ resultados?$/ }).click();
    await expect(sheet).toBeHidden();
  } else {
    const sidebar = page.getByRole("complementary", { name: "Filtros" });
    await sidebar.getByRole("checkbox", { name: /Impresoras/ }).check();
    await expect(page).toHaveURL(/\/catalogo\/impresoras$/);
    await page
      .getByRole("complementary", { name: "Filtros" })
      .getByRole("checkbox", { name: /En oferta/ })
      .check();
    await expect(page).toHaveURL(/\/catalogo\/impresoras\?oferta=1$/);
  }
  await expect(page.getByRole("list", { name: "Filtros activos" })).toBeVisible();
  await page.getByRole("combobox", { name: "Ordenar por" }).selectOption("price_asc");
  await expect(page).toHaveURL(/orden=price_asc/);
  await page.getByRole("link", { name: "Limpiar todo" }).click();
  await expect(page).toHaveURL(/\/catalogo\?orden=price_asc$/);
});

test("el menú (celular y escritorio) lleva a todas las secciones y de vuelta al inicio", async ({
  page,
}) => {
  await page.goto("/contacto");
  // Desde cualquier página se vuelve al inicio por las migas de pan y por el menú.
  await expect(
    page.getByRole("navigation", { name: "Ruta" }).getByRole("link", { name: "Inicio" }),
  ).toHaveAttribute("href", "/");
  await page.getByRole("button", { name: "Abrir menú" }).click();
  const menu = page.getByRole("dialog", { name: "Menú" });
  for (const name of ["Inicio", "Todo el catálogo", "Ofertas vigentes", "Contacto y ubicación"]) {
    await expect(menu.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await menu.getByRole("link", { name: "Inicio", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(menu).toBeHidden();

  // Tras navegar desde el menú, este se cerró y un solo clic lo vuelve a abrir.
  await page.getByRole("button", { name: "Abrir menú" }).click();
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Impresoras" }).click();
  await expect(page).toHaveURL(/\/catalogo\/impresoras$/);
  await expect(menu).toBeHidden();
});

test("en celular el encabezado fijo no ocupa más de 120 px", async ({ page, isMobile }) => {
  test.skip(!isMobile, "solo aplica en celular");
  await page.goto("/");
  const header = await page.getByRole("banner").boundingBox();
  expect(header?.height ?? 0).toBeLessThanOrEqual(120);
});

test("la barra fija de compra solo existe en celular y se oculta cuando el botón principal se ve", async ({
  page,
  isMobile,
}) => {
  await page.goto("/producto/multifuncional-laser-b-n-45-ppm-a3-mf-4501");
  const main = buyBox(page).getByRole("button", { name: "Pedir por WhatsApp" });
  const bar = page
    .getByRole("button", { name: "Pedir", exact: true, includeHidden: true })
    .locator("..");
  if (isMobile) {
    // Como en el prototipo: al cargar, el botón principal queda abajo y la barra ya se ve.
    await expect(bar).toHaveAttribute("aria-hidden", "false");
    await main.scrollIntoViewIfNeeded();
    await expect(bar).toHaveAttribute("aria-hidden", "true");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(bar).toHaveAttribute("aria-hidden", "false");
  } else {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(bar).toHaveAttribute("aria-hidden", "true");
    // En escritorio el pie no reserva el espacio de la barra.
    await expect(page.getByRole("contentinfo")).toHaveCSS("padding-bottom", "40px");
  }
});

test("con señal lenta, dos filtros seguidos se suman en lugar de pisarse (C13, C20)", async ({
  page,
  isMobile,
}) => {
  await page.goto("/catalogo");
  await expect(results(page).getByRole("listitem").first()).toBeVisible();
  // Cada navegación del cliente tarda en responder, como con mala señal.
  await page.route("**/catalogo**", async (route) => {
    if (route.request().headers()["rsc"] === "1")
      await new Promise((done) => setTimeout(done, 1_500));
    await route.fallback();
  });
  let filters = page.getByRole("complementary", { name: "Filtros" });
  if (isMobile) {
    await page.getByRole("button", { name: /^Filtros/ }).click();
    filters = page.getByRole("dialog", { name: "Filtros" });
  }
  await filters.getByRole("checkbox", { name: /Segunda mano/ }).check();
  await filters.getByRole("checkbox", { name: /En oferta/ }).check();
  await expect(page).toHaveURL(/\/catalogo\?condicion=used&oferta=1$/);
  await expect(filters.getByRole("checkbox", { name: /Segunda mano/ })).toBeChecked();
  await expect(filters.getByRole("checkbox", { name: /En oferta/ })).toBeChecked();
});

test("con señal lenta, pedir antes de que cargue la aplicación también redirige a WhatsApp", async ({
  page,
}) => {
  // Se bloquean los paquetes de JavaScript: la página se ve (los scripts en línea sí corren) pero React
  // no se ha hidratado, así que el botón envía el formulario de forma nativa y el servidor responde 303.
  // Solo los scripts: en Next 16 las hojas de estilo también viven en /_next/static/chunks.
  await page.route("**/_next/static/chunks/**", (route) =>
    route.request().resourceType() === "script" ? route.abort() : route.fallback(),
  );
  expectConsoleError(page, /Failed to load resource/);

  // Playwright no intercepta peticiones que llegan por redirección: se captura el 303 del servidor y se
  // responde aquí mismo, para que la prueba nunca salga a WhatsApp de verdad.
  let location = "";
  await page.route("**/producto/**", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    const response = await route.fetch({ maxRedirects: 0 });
    location = response.headers()["location"] ?? "";
    return route.fulfill({ status: 200, contentType: "text/html", body: "<p>Redirigido</p>" });
  });

  await page.goto("/producto/multifuncional-laser-b-n-45-ppm-a3-mf-4501-cn");
  await page.getByRole("button", { name: "Pedir por WhatsApp" }).click();
  await expect.poll(() => location).toContain("https://wa.me/573000000000");
  expect(new URL(location).searchParams.get("text")).toContain("Ref: MF-4501-CN");
});

test.describe("aviso de Términos y Política de privacidad al entrar", () => {
  test.use({ legalConsent: false });

  const notice = (page: Page) => page.getByRole("dialog", { name: "Antes de continuar" });

  test("pide aceptar los dos documentos por separado y no se cierra sin aceptar", async ({
    page,
    context,
  }) => {
    // Con el ancla que el dueño usó al reportar el error de hidratación (es el inicio; en el prototipo era el
    // panel). La prueba falla si la consola registra cualquier error, también uno de hidratación.
    await page.goto("/#gestion-x7k2");
    const dialog = notice(page);
    await expect(dialog).toBeVisible();
    const continueButton = dialog.getByRole("button", { name: "Continuar" });
    const terms = dialog.getByRole("checkbox", { name: "Acepto los Términos y condiciones" });
    const privacy = dialog.getByRole("checkbox", { name: "Acepto la Política de privacidad" });
    await expect(terms).not.toBeChecked();
    await expect(privacy).not.toBeChecked();
    await expect(continueButton).toBeDisabled();

    for (const [name, href] of [
      [/Leer los Términos y condiciones/, "/terminos"],
      [/Leer la Política de privacidad/, "/privacidad"],
    ] as const) {
      const link = dialog.getByRole("link", { name });
      await expect(link).toHaveAttribute("href", href);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }

    // Escape (dos veces, por si el navegador cierra con la segunda) no lo quita.
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeVisible();

    // El foco no llega a nada de la página detrás del aviso (queda inerte). Con un modal nativo, tras el
    // último control el foco pasa a la interfaz del navegador (aquí, el documento) y vuelve al aviso.
    for (let step = 0; step < 8; step++) {
      await page.keyboard.press("Tab");
      const focus = await page.evaluate(() =>
        document.activeElement === document.body
          ? "navegador"
          : document.activeElement?.closest("dialog")
            ? "aviso"
            : "página",
      );
      expect(focus).not.toBe("página");
    }

    await terms.check();
    await expect(continueButton).toBeDisabled();
    await privacy.check();
    await continueButton.click();
    await expect(dialog).toHaveCount(0);

    const cookie = (await context.cookies()).find(({ name }) => name === LEGAL_CONSENT_COOKIE);
    expect(cookie?.value).toBe(legalConsentValue(CURRENT_LEGAL_VERSIONS));
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeAttached();
    await expect(notice(page)).toHaveCount(0);
  });

  test("vuelve a preguntar si cambia la versión de un documento", async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([
      {
        name: LEGAL_CONSENT_COOKIE,
        value: legalConsentValue({ ...CURRENT_LEGAL_VERSIONS, terms: "2020-01-01" }),
        url: baseURL ?? "",
      },
    ]);
    await page.goto("/catalogo");
    await expect(notice(page)).toBeVisible();
  });

  test("los Términos y la Política se leen sin el aviso, y son indexables", async ({ page }) => {
    for (const [path, title] of [
      ["/terminos", "Términos y condiciones"],
      ["/privacidad", "Política de privacidad y tratamiento de datos personales"],
    ] as const) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
      await expect(page.getByText(/^Vigente desde el \d+ de \w+ de \d{4}\.$/)).toBeVisible();
      await expect(notice(page)).toHaveCount(0);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        new RegExp(`${path}$`),
      );
      // Ningún texto dice que el documento sea de ejemplo o provisional (pedido del dueño).
      await expect(page.getByRole("main")).not.toContainText(
        /de ejemplo|provisional|inventad|ilustrativ/i,
      );
    }
    await expect(page.getByRole("main")).toContainText("Ley 1581 de 2012");
    await expect(page.getByRole("main")).toContainText("Supabase");

    // Al pasar a otra página de la tienda, el aviso aparece.
    await page
      .getByRole("navigation", { name: "Ruta" })
      .getByRole("link", { name: "Inicio" })
      .click();
    await expect(notice(page)).toBeVisible();
  });

  test("el HTML del servidor trae la página completa y no el aviso (buscadores, hidratación)", async ({
    request,
  }) => {
    const html = await (await request.get("/")).text();
    expect(html).toContain("Fotocopiadoras e impresoras en Medellín");
    expect(html).not.toContain("Antes de continuar");
  });
});
