import {
  type APIRequestContext,
  expect,
  type Locator,
  type Page,
  test as base,
} from "@playwright/test";

import {
  CURRENT_LEGAL_VERSIONS,
  LEGAL_CONSENT_COOKIE,
  legalConsentValue,
} from "../src/shared/ui/legal-consent-cookie";

/*
 * Pruebas de humo: recorren la tienda como un cliente, sobre la compilación de producción.
 * Validan que las capas estén bien conectadas (rutas → caché → casos de uso → adaptadores).
 * Usan el catálogo de demostración en memoria (sin DATABASE_URL), cuyas fechas son relativas a hoy:
 * 8 categorías y productos solo en 4 de ellas (ADR-0021).
 */

/**
 * Por defecto la persona ya aceptó los Términos y la Política (cookie con las versiones vigentes), para
 * probar los pedidos directos. Las pruebas de aceptación al pedir desactivan esta cookie.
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
// La ficha publica varios bloques JSON-LD (negocio, sitio, producto, migas): se busca el del producto.
const productJsonLd = async (page: Page) =>
  (
    await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((scripts) => scripts.map((script) => JSON.parse(script.textContent ?? "{}")))
  ).find((node) => node["@type"] === "Product") ?? {};
// La foto de la galería, no su miniatura («Miniatura: …, foto 1 de 3»).
const galleryPhoto = (page: Page, number: number) =>
  page.getByRole("img", { name: new RegExp(`^(?!Miniatura: ).*foto ${number} de 3$`) });
/** Contador del carrito visible en el encabezado (en celular y en escritorio está en sitios distintos). */
const cartCount = (page: Page, units: number) =>
  page
    .getByRole("banner")
    .getByText(`${units} ${units === 1 ? "unidad" : "unidades"}`)
    .filter({ visible: true });

/** Las 8 categorías de la tienda, en su orden, y cuáles tienen productos en la demostración (ADR-0021). */
const CATEGORIES = [
  { slug: "impresoras-y-produccion", name: "Impresoras y producción", filled: true },
  { slug: "guillotinas", name: "Guillotinas", filled: true },
  { slug: "toneres-y-suministros", name: "Tóneres y suministros", filled: false },
  { slug: "laminadoras", name: "Laminadoras", filled: true },
  { slug: "argolladoras-y-perforadoras", name: "Argolladoras y perforadoras", filled: false },
  { slug: "equipos-de-oficina", name: "Equipos de oficina", filled: false },
  { slug: "identificacion", name: "Identificación", filled: false },
  { slug: "papeleria", name: "Papelería", filled: true },
] as const;
const FILLED_CATEGORIES = CATEGORIES.filter(({ filled }) => filled);
const EMPTY_CATEGORIES = CATEGORIES.filter(({ filled }) => !filled);
const CATEGORY_NAMES = CATEGORIES.map(({ name }) => name);

/** Fichas de la demostración que usan varias pruebas. */
const MF_4501_PATH = "/producto/multifuncional-laser-b-n-45-ppm-a3-mf-4501";
const LAMINATOR_PATH = "/producto/laminadora-termica-a3-lm-a3-01";
// Ofertas y precios de 8 dígitos ($31.410.000 y $10.400.000): el peor caso de ancho a 320 px.
const COLOR_MFP_PATH = "/producto/multifuncional-color-30-ppm-a3-con-finalizador-mc-3001f";
const MF_4501_CN_PATH = "/producto/multifuncional-laser-b-n-45-ppm-a3-mf-4501-cn";

// Ninguna página debe registrar errores en la consola del navegador, salvo los que una prueba espere.
const consoleErrors = new WeakMap<Page, string[]>();
const expectedConsoleErrors = new WeakMap<Page, RegExp>();
const expectConsoleError = (page: Page, pattern: RegExp) =>
  expectedConsoleErrors.set(page, pattern);

test.beforeEach(({ page }) => {
  const errors: string[] = [];
  consoleErrors.set(page, errors);
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`${message.text()} (${page.url()})`);
  });
  page.on("pageerror", (error) => errors.push(`${error.message} (${page.url()})`));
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

/** Rutas (sin el dominio) de las URL que lista `/sitemap.xml`. */
async function sitemapPaths(request: APIRequestContext) {
  const xml = await (await request.get("/sitemap.xml")).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1] ?? "").pathname);
}

/** El valor de una directiva de la CSP, o `undefined` si no la trae. */
const cspDirective = (policy: string | undefined, name: string) =>
  new RegExp(`(?:^|; )${name} ([^;]*)`).exec(policy ?? "")?.[1];

test("el inicio muestra el destacado como producto, no como ventana emergente (C16, 2.4)", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Impresoras, guillotinas, laminadoras, tóner y papelería en Medellín",
  );
  const featured = page.getByRole("article").filter({ hasText: "Destacado" }).first();
  await expect(featured.getByRole("button", { name: "Pedir por WhatsApp" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Ofertas vigentes" })).toBeVisible();
  const highestPriced = page.getByRole("region", { name: "Algunos de nuestros productos" });
  await expect(
    highestPriced.getByRole("heading", { name: "Algunos de nuestros productos" }),
  ).toBeVisible();
  await expect(highestPriced.getByRole("link", { name: "Ver catálogo" })).toHaveAttribute(
    "href",
    "/catalogo?orden=price_desc",
  );
});

test("el inicio tiene un círculo por categoría: foto real si hay productos, ícono si no (ADR-0021)", async ({
  page,
}) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Compra por categoría" });
  const links = section.getByRole("link");
  // Las 8 categorías, en el orden de la tienda, y "Ofertas" al final porque hay ofertas vigentes.
  await expect(links).toHaveText([...CATEGORY_NAMES, "Ofertas"]);
  for (const { slug, name } of FILLED_CATEGORIES) {
    const circle = section.getByRole("link", { name, exact: true });
    await expect(circle, name).toHaveAttribute("href", `/catalogo/${slug}`);
    await expect(circle.locator("img"), `${name}: foto del producto`).toHaveCount(1);
  }
  for (const { slug, name } of EMPTY_CATEGORIES) {
    const circle = section.getByRole("link", { name, exact: true });
    await expect(circle, name).toHaveAttribute("href", `/catalogo/${slug}`);
    // Nunca una foto prestada de otra categoría: solo el ícono dibujado.
    await expect(circle.locator("img"), `${name}: sin foto`).toHaveCount(0);
    await expect(circle.locator("svg").first(), `${name}: ícono`).toBeVisible();
  }
  await expect(section.getByRole("link", { name: "Ofertas", exact: true })).toHaveAttribute(
    "href",
    "/catalogo?oferta=1",
  );
});

test("'Compra por condición' explica los tres rótulos con ícono y sin fotos (ADR-0021)", async ({
  page,
}) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Compra por condición" });
  await expect(section.getByRole("heading", { level: 3 })).toHaveText([
    "Nuevo",
    "Reacondicionada",
    "Importada de segunda",
  ]);
  for (const description of [
    "Producto sin uso.",
    "Equipo usado que nuestro taller revisó y restauró antes de ponerlo a la venta.",
    "Equipo usado traído de otro país. Puede tener señales de uso.",
  ]) {
    await expect(section.getByText(description)).toBeVisible();
  }
  // Una foto de un equipo concreto sugeriría que es la unidad que se vende.
  await expect(section.locator("img")).toHaveCount(0);
  for (const item of await section.getByRole("listitem").all()) {
    await expect(item.locator("svg").first()).toBeVisible();
  }
  await expect(page.getByText(/Segunda mano|Como nuevo/)).toHaveCount(0);

  await section.getByRole("link", { name: /Reacondicionada/ }).click();
  await expect(page).toHaveURL(/\/catalogo\?condicion=like_new$/);
  await expect(results(page).getByRole("listitem").first()).toBeVisible();
});

test("el catálogo filtra por condición desde la URL, con los rótulos del cliente", async ({
  page,
}) => {
  for (const [code, label] of [
    ["new", "Nuevo"],
    ["like_new", "Reacondicionada"],
    ["used", "Importada de segunda"],
  ] as const) {
    await page.goto(`/catalogo?condicion=${code}`);
    await expect(results(page).getByRole("listitem").first()).toBeVisible();
    const badges = await results(page)
      .getByText(/^(Nuevo|Reacondicionada|Importada de segunda)$/)
      .allTextContents();
    expect(new Set(badges), code).toEqual(new Set([label]));
    await expect(
      page.getByRole("main").getByRole("link", { name: label, exact: true }),
    ).toHaveAttribute("aria-current", "true");
  }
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

test("cada categoría con productos tiene su página indexable (N2)", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("main")
    .getByRole("link", { name: "Impresoras y producción", exact: true })
    .click();
  await expect(page).toHaveURL(/\/catalogo\/impresoras-y-produccion$/);
  // El menú y las migas usan el nombre de la base; el H1 y el título, el nombre de búsqueda.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Impresoras, multifuncionales y fotocopiadoras en Medellín",
  );
  await expect(page).toHaveTitle("Impresoras, multifuncionales y fotocopiadoras en Medellín");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/catalogo\/impresoras-y-produccion$/,
  );
  // Con productos se indexa: ninguna etiqueta robots la excluye.
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
});

test("una categoría sin productos lo dice, ofrece escribir por WhatsApp y no se indexa (ADR-0021)", async ({
  page,
}) => {
  for (const { slug, name } of EMPTY_CATEGORIES) {
    await page.goto(`/catalogo/${slug}`);
    const main = page.getByRole("main");
    await expect(page.getByRole("heading", { level: 1 }), name).toHaveText(`${name} en Medellín`);
    await expect(
      main.getByRole("heading", { level: 2, name: "Pronto tendremos productos en esta categoría" }),
      name,
    ).toBeVisible();
    await expect(
      main.getByText("Escríbenos por WhatsApp y te ayudamos a conseguirlo."),
      name,
    ).toBeVisible();
    // Honesto: ni lista de productos ni tarjetas inventadas.
    await expect(results(page), name).toHaveCount(0);
    await expect(main.getByRole("article"), name).toHaveCount(0);

    // El mensaje de WhatsApp nombra la categoría; el servidor lo arma, no el navegador.
    const whatsapp = main.getByRole("link", { name: "Escribir por WhatsApp", exact: true });
    await expect(whatsapp, name).toHaveAttribute("target", "_blank");
    await expect(whatsapp, name).toHaveAttribute("rel", "noopener noreferrer");
    const href = (await whatsapp.getAttribute("href")) ?? "";
    expect(href, name).toMatch(/^https:\/\/wa\.me\/573000000000\?text=/);
    const message = new URL(href).searchParams.get("text") ?? "";
    expect(message, name).toMatch(/^Hola, vengo de la página web de .+\./);
    expect(message, name).toContain(`algo de la categoría ${name}`);

    await expect(main.getByRole("link", { name: "Ver todo el catálogo" }), name).toHaveAttribute(
      "href",
      "/catalogo",
    );
    // Sin productos no compite en Google con las categorías que sí los tienen; sigue siendo rastreable.
    await expect(page.locator('meta[name="robots"]'), name).toHaveAttribute("content", /noindex/);
    await expect(page.locator('link[rel="canonical"]'), name).toHaveAttribute(
      "href",
      new RegExp(`/catalogo/${slug}$`),
    );
  }
});

test("una categoría con productos no dice 'pronto' cuando un filtro no encuentra nada (ADR-0021)", async ({
  page,
}) => {
  await page.goto("/catalogo/guillotinas?condicion=used");
  const main = page.getByRole("main");
  await expect(
    main.getByRole("heading", { level: 2, name: "No hay productos con esos filtros" }),
  ).toBeVisible();
  await expect(main.getByText("Pronto tendremos productos en esta categoría")).toHaveCount(0);
  // El filtro lleva noindex (ADR-0025), pero apunta a la categoría, que tiene productos y sigue indexable.
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/catalogo\/guillotinas$/,
  );
  await page.goto("/catalogo/guillotinas");
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
});

test("el filtro de categorías cuenta 0 en las vacías, el conteo real en las demás y suma el total (ADR-0021)", async ({
  page,
  isMobile,
}) => {
  await page.goto("/catalogo/identificacion");
  // En escritorio es el panel lateral; en celular, la hoja inferior con los mismos grupos.
  let filters = page.getByRole("complementary", { name: "Filtros" });
  if (isMobile) {
    await page.getByRole("button", { name: /^Filtros/ }).click();
    filters = page.getByRole("dialog", { name: "Filtros" });
  }
  const countOf = async (name: string) => {
    // El nombre de la casilla es "<categoría> <conteo>".
    const label = await filters
      .getByRole("checkbox", { name: new RegExp(`^${name} \\d+$`) })
      .evaluate((input) => input.closest("label")?.textContent ?? "");
    return Number(label.slice(name.length));
  };

  await expect(filters.getByRole("checkbox", { name: /^Identificación \d+$/ })).toBeChecked();
  for (const { name } of EMPTY_CATEGORIES) {
    expect(await countOf(name), name).toBe(0);
  }
  // La demostración tiene una sola pieza en cada una de estas tres; "Impresoras y producción" crece
  // cuando el panel crea productos, así que solo se pide que tenga.
  for (const name of ["Guillotinas", "Laminadoras", "Papelería"]) {
    expect(await countOf(name), name).toBe(1);
  }
  // Un grupo de tres variantes y el equipo a color son dos resultados del catálogo.
  expect(await countOf("Impresoras y producción")).toBeGreaterThanOrEqual(2);

  // La categoría vacía no tiene resultados y la página lo dice igual en todas partes.
  await expect(page.getByRole("heading", { level: 2, name: "0 resultados" })).toBeAttached();
  if (isMobile) {
    await expect(filters.getByRole("button", { name: "Sin resultados" })).toBeVisible();
  }

  // En el catálogo completo, los conteos por categoría suman el total de la misma respuesta.
  await page.goto("/catalogo");
  if (isMobile) {
    await page.getByRole("button", { name: /^Filtros/ }).click();
    filters = page.getByRole("dialog", { name: "Filtros" });
  }
  let sum = 0;
  for (const name of CATEGORY_NAMES) sum += await countOf(name);
  const total = await page
    .getByRole("heading", { level: 2, name: /^\d+ resultados?$/ })
    .evaluate((heading) => Number.parseInt(heading.textContent ?? "", 10));
  expect(sum).toBe(total);
  expect(total).toBeGreaterThanOrEqual(5);
});

test("el sitemap lista las categorías con productos y deja fuera las vacías (ADR-0021)", async ({
  request,
}) => {
  const paths = await sitemapPaths(request);
  for (const { slug } of FILLED_CATEGORIES) expect(paths, slug).toContain(`/catalogo/${slug}`);
  for (const { slug } of EMPTY_CATEGORIES) expect(paths, slug).not.toContain(`/catalogo/${slug}`);
  // La categoría de ensayo ya no existe, y el producto oculto tampoco se lista.
  expect(paths).not.toContain("/catalogo/impresoras");
  expect(paths.filter((path) => path.endsWith("-im-a4-01"))).toEqual([]);
  for (const path of ["/", "/catalogo", "/contacto", "/terminos", "/privacidad"]) {
    expect(paths, path).toContain(path);
  }
});

test("la búsqueda del encabezado lleva al catálogo con resultados", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("searchbox", { name: "Buscar en la tienda" });
  await expect(search).toHaveAttribute("placeholder", "Buscar impresoras, tóner, papelería…");
  await search.fill("laminadora");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/catalogo\?q=laminadora/);
  await expect(page.getByText('Resultados para "laminadora"')).toBeVisible();
  await expect(results(page).getByRole("link", { name: /Laminadora térmica A3/ })).toBeVisible();
  // Como en el prototipo, el buscador muestra la búsqueda actual.
  await expect(search).toHaveValue("laminadora");
});

test("pedir por WhatsApp abre el chat con el pedido y el precio aplicado (C5, C6, 2.3, 2.5)", async ({
  page,
}) => {
  let chatUrl = "";
  await page.route("https://wa.me/**", async (route) => {
    chatUrl = route.request().url();
    await route.fulfill({ status: 200, contentType: "text/html", body: "<p>WhatsApp</p>" });
  });

  await openProduct(page, "PF-A4-20", /Papel fotográfico brillante A4/);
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
  expect(message).toContain("Ref: PF-A4-20 · Condición: Nuevo");
  expect(message).toContain("Cantidad: 2 · Precio: $ 17.000 c/u (oferta hasta el ");
  expect(message).toContain("antes $ 20.000) · Subtotal: $ 34.000");
  expect(message).toContain("Acepta financiamiento: No");
  expect(message).toContain("Total estimado: $ 34.000");
  // Por decisión del dueño el mensaje no lleva el enlace de la ficha: la referencia basta (ADR-0019).
  expect(message).not.toMatch(/https?:\/\//);
});

test("una pieza única se pide sin selector de cantidad y muestra su estado (C14, C15)", async ({
  page,
}) => {
  await openProduct(page, "MF-4501-CN", /Multifuncional láser B\/⁠?N 45 ppm A3/);
  await expect(page.getByText("Estado del equipo: Reacondicionada")).toBeVisible();
  await expect(page.getByRole("group", { name: "Cantidad" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Pedir por WhatsApp" })).toBeVisible();

  // La ficha sirve igual a guillotinas o papel: el bloque ya no dice "equipo" y no promete garantía de fábrica.
  await expect(page.getByRole("heading", { level: 2, name: "Sobre este artículo" })).toBeVisible();
  // Bajo los botones va el aviso de tarjetas (corrección 1 del cliente) y no los tres textos que lo ocupaban.
  await expect(
    buyBox(page).getByText("Recibimos todas las tarjetas, débito y crédito."),
  ).toBeVisible();
  await expect(
    buyBox(page).getByText(
      /El mensaje llega con el nombre|Puedes verlo en la tienda|te confirmamos por WhatsApp el estado/,
    ),
  ).toHaveCount(0);
  await expect(
    page.getByText(/Sobre este equipo|Garantía de fábrica|Revisado en nuestro taller/),
  ).toHaveCount(0);
  // Solo se ofrecen las condiciones del mismo modelo que hay disponibles: la agotada no sale como opción.
  const variants = page.getByRole("navigation", { name: "Condición: Reacondicionada" });
  for (const label of ["Nuevo", "Reacondicionada"]) {
    await expect(variants.getByRole("link", { name: new RegExp(`^${label}`) })).toBeVisible();
  }
  await expect(variants.getByRole("link", { name: /^Importada de segunda/ })).toHaveCount(0);
});

test("cambiar de variante navega a su ficha y cambia referencia, precio y foto", async ({
  page,
}) => {
  await page.goto(MF_4501_PATH);
  const photo = page
    .getByRole("button", { name: /Ampliar/ })
    .first()
    .locator("img");
  const originalPhoto = await photo.getAttribute("src");
  await expect(buyBox(page)).toContainText("14.628.000");
  await page
    .getByRole("navigation", { name: "Condición: Nuevo" })
    .getByRole("link", { name: "Reacondicionada", exact: true })
    .click();
  await expect(page).toHaveURL(MF_4501_CN_PATH);
  await expect(page.getByText("Ref. MF-4501-CN", { exact: true })).toBeVisible();
  await expect(buyBox(page)).toContainText("10.400.000");
  await expect(photo).not.toHaveAttribute("src", originalPhoto ?? "");
  const selector = page.getByRole("navigation", { name: "Condición: Reacondicionada" });
  await expect(
    selector.getByRole("link", { name: "Reacondicionada", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await expect(selector.getByText("Importada de segunda", { exact: true })).toHaveCount(0);
});

test("el selector de variantes navega sin JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(`${baseURL}${MF_4501_PATH}`);
    await page
      .getByRole("navigation", { name: "Condición: Nuevo" })
      .getByRole("link", { name: "Reacondicionada", exact: true })
      .click();
    await expect(page).toHaveURL(new RegExp(`${MF_4501_CN_PATH}$`));
    await expect(buyBox(page)).toContainText("10.400.000");
  } finally {
    await context.close();
  }
});

test("el catálogo presenta una tarjeta por grupo y el filtro elige la variante coincidente", async ({
  page,
}) => {
  await page.goto("/catalogo?q=MF-4501");
  await expect(results(page).getByRole("article")).toHaveCount(1);
  await expect(results(page).getByText("Más opciones")).toBeVisible();
  await expect(results(page).getByText("Ref. MF-4501", { exact: true })).toBeVisible();
  await page.goto("/catalogo?q=MF-4501&condicion=like_new");
  await expect(results(page).getByRole("article")).toHaveCount(1);
  await expect(results(page).getByRole("link", { name: /Multifuncional/ })).toHaveAttribute(
    "href",
    MF_4501_CN_PATH,
  );
});

test("una pieza única vendida queda agotada y no se puede pedir (A4, C15)", async ({ page }) => {
  await openProduct(page, "MF-4501-SM", /Multifuncional láser B\/⁠?N 45 ppm A3/);
  await expect(page.getByText("Estado del equipo: Importada de segunda")).toBeVisible();
  await expect(buyBox(page).getByRole("button", { name: "Pedir por WhatsApp" })).toHaveCount(0);
  await expect(buyBox(page).getByRole("button", { name: "Agregar al carrito" })).toHaveCount(0);
  const ask = buyBox(page).getByRole("link", { name: "Preguntar por WhatsApp" });
  await expect(ask).toBeVisible();
  const question = new URL((await ask.getAttribute("href")) ?? "").searchParams.get("text") ?? "";
  expect(question).toContain("(Ref: MF-4501-SM) aparece agotado");
  expect(question).not.toMatch(/https?:\/\//);
  const jsonLd = await productJsonLd(page);
  expect(jsonLd.offers.availability).toBe("https://schema.org/SoldOut");
});

test("cada ficha y categoría con productos está en el sitemap, y la ficha publica datos estructurados (N1)", async ({
  page,
  request,
}) => {
  const paths = await sitemapPaths(request);
  const productPaths = paths.filter((path) => path.startsWith("/producto/"));
  // Los 7 productos visibles de la demostración (el octavo está oculto); el panel puede sumar más.
  expect(productPaths.length).toBeGreaterThanOrEqual(7);
  for (const reference of [
    "mf-4501",
    "mf-4501-cn",
    "mf-4501-sm",
    "mc-3001f",
    "gu-a4-01",
    "lm-a3-01",
    "pf-a4-20",
  ]) {
    expect(
      productPaths.filter((path) => path.endsWith(`-${reference}`)),
      reference,
    ).toHaveLength(1);
  }
  expect(paths).toContain("/catalogo/impresoras-y-produccion");
  expect(paths).toContain("/terminos");
  expect(paths).toContain("/privacidad");

  await page.goto(productPaths[0] ?? "");
  const jsonLd = await productJsonLd(page);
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
    // La cifra del precio va en Inter 500 con cifras tabulares (ADR-0016); el título sigue en Roboto.
    const figure = await available
      .first()
      .locator("p", { has: page.getByText(/^Precio:/) })
      .evaluate((element) => {
        const style = getComputedStyle(element);
        return [style.fontFamily, style.fontWeight, style.fontVariantNumeric];
      });
    expect(figure[0], path).toMatch(/^"?Inter"?,/);
    expect(figure.slice(1), path).toEqual(["500", "tabular-nums"]);
    expect(
      await available
        .first()
        .getByRole("link")
        .first()
        .evaluate((element) => getComputedStyle(element).fontFamily),
      path,
    ).toMatch(/Roboto/);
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
  // Corrección 3 del cliente: el horario es un mensaje fijo, sin estado abierto/cerrado.
  await expect(footer.getByText("Abierto 24/7.")).toBeVisible();
  // Las 8 categorías de la tienda, también las vacías, en el orden del cliente.
  await expect(footer.getByRole("region", { name: "Categorías" }).getByRole("link")).toHaveText(
    CATEGORY_NAMES,
  );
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
    await page.goto(MF_4501_PATH);
    await expect(page.getByRole("button", { name: "Pedir", exact: true })).toBeVisible();
  } else {
    const header = page.getByRole("banner");
    // "Contacto" cubre ubicación, correo y WhatsApp: todo eso vive en /contacto.
    const contact = header.getByRole("navigation", { name: "Tienda" }).getByRole("link", {
      name: /Contacto/,
    });
    await expect(contact).toBeVisible();
    await expect(contact).toHaveAttribute("href", "/contacto");
    await expect(header.getByRole("link", { name: /Cómo llegar/ })).toHaveCount(0);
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

  await page.goto("/catalogo?q=PF-A4-20");
  await results(page)
    .getByRole("button", { name: /Agregar/ })
    .click();
  await expect(page.getByRole("status").filter({ hasText: "Agregado al carrito" })).toBeVisible();
  await expect(cartCount(page, 1)).toBeVisible();

  await openProduct(page, "MF-4501-CN", /Multifuncional láser B\/⁠?N 45 ppm A3/);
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
  await page.getByRole("button", { name: /Una unidad más de Papel/ }).click();
  await expect(page.getByLabel(/Cantidad de Papel/)).toHaveText("2");
  await expect(cartCount(page, 3)).toBeVisible();
  await expect(page.getByText("Total estimado")).toBeVisible();

  await page.getByRole("button", { name: "Enviar pedido por WhatsApp" }).click();
  await expect.poll(() => chatUrl).toContain("https://wa.me/573000000000");
  const message = new URL(chatUrl).searchParams.get("text") ?? "";
  expect(message).toContain("Ref: PF-A4-20 · Condición: Nuevo");
  expect(message).toContain("Cantidad: 2 · Precio: $ 17.000 c/u");
  expect(message).toContain("Ref: MF-4501-CN · Condición: Reacondicionada");
  expect(message).not.toMatch(/https?:\/\//);

  await page.goto("/carrito");
  await page.getByRole("button", { name: /Quitar Papel/ }).click();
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

  // PF-A4-20 disponible, una pieza única con 5 unidades, otra ya vendida y un producto que no existe.
  await setCart([
    { productId: "pf-a4-20", quantity: 1 },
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
  await expect(summary).toContainText("1 x PF-A4-20");
  await expect(summary).toContainText("1 x MF-4501-CN");
  await expect(summary).not.toContainText("MF-4501-SM");
  await expect(summary).toContainText("Total estimado$ 10.417.000");
  await expect(summary.getByText("Recibimos todas las tarjetas, débito y crédito.")).toBeVisible();

  await summary.getByRole("button", { name: "Enviar pedido por WhatsApp" }).click();
  await expect.poll(() => chatUrl).toContain("https://wa.me/573000000000");
  // La petición se captura antes de que la página termine de llegar: navegar ya la interrumpiría.
  await page.waitForURL(/^https:\/\/wa\.me\//);
  const message = new URL(chatUrl).searchParams.get("text") ?? "";
  expect(message).toContain("Ref: PF-A4-20");
  expect(message).toMatch(/Ref: MF-4501-CN · Condición: Reacondicionada\n\s+Cantidad: 1 ·/);
  expect(message).not.toContain("MF-4501-SM");
  expect(message).toContain("Total estimado: $ 10.417.000");

  // Con solo el agotado no hay nada que pedir.
  await setCart([{ productId: "mf-4501-sm", quantity: 1 }]);
  await page.goto("/carrito");
  await expect(
    page.getByText("Este producto se agotó y no se incluirá en el pedido."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Enviar pedido por WhatsApp" })).toBeDisabled();
});

test("la flecha Volver regresa a donde se venía y, en un enlace directo, sube un nivel", async ({
  page,
}) => {
  // Llegando navegando desde el catálogo: retrocede en el historial, con la búsqueda intacta.
  await openProduct(page, "MF-4501-CN", /Multifuncional láser B\/⁠?N 45 ppm A3/);
  await page.getByRole("link", { name: "Volver" }).click();
  await expect(page).toHaveURL(/\/catalogo\?q=MF-4501-CN/);

  // Enlace directo en una pestaña nueva (sin historial): sube a la categoría del producto.
  const direct = await page.context().newPage();
  await direct.goto(MF_4501_PATH);
  await direct.getByRole("link", { name: "Volver" }).click();
  await expect(direct).toHaveURL(/\/catalogo\/impresoras-y-produccion$/);
});

test("la foto se abre en un panel grande (no a pantalla completa) con lupa, y Escape aleja y luego cierra", async ({
  page,
}) => {
  await page.goto(MF_4501_PATH);
  await expect(page.getByText(/ilustrativa/i)).toHaveCount(0);
  const opener = page.getByRole("button", { name: "Ampliar foto 1 de 3" });
  await opener.click();
  const viewer = page.getByRole("dialog", { name: /Multifuncional/ });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByText("Foto 1 de 3")).toBeVisible();
  // Panel grande con margen alrededor: no tapa toda la pantalla.
  const box = await viewer.boundingBox();
  const size = page.viewportSize();
  expect(box !== null && size !== null && box.width < size.width && box.height < size.height).toBe(
    true,
  );

  const lens = viewer.getByRole("button", { name: /^Lupa sobre la foto/ });
  await lens.click();
  await expect(lens).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(lens).toHaveAttribute("aria-pressed", "false");
  await expect(viewer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(opener).toBeFocused();
});

test("contacto: ubicación, redes y cotización por correo validada en el servidor (C8, C9, C10)", async ({
  page,
}) => {
  await page.goto("/contacto");
  await expect(page.getByRole("heading", { name: /Visita la tienda en Medellín/ })).toBeVisible();
  const main = page.getByRole("main");
  // Un solo "Abierto 24/7" en la tarjeta de visita (el encabezado lo repite dentro de su frase).
  await expect(main.getByText("Abierto 24/7", { exact: true })).toBeVisible();
  await expect(main.getByText(/Cerrado|Abierto ahora/)).toHaveCount(0);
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
    "/catalogo/impresoras-y-produccion",
    "/catalogo/identificacion",
    MF_4501_PATH,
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

test("la CSP de la tienda admite solo los reproductores y el almacenamiento de videos (ADR-0021)", async ({
  request,
}) => {
  // Toda página de la tienda lleva la misma política: inicio, categorías (también vacías), ficha, carrito.
  for (const path of [
    "/",
    "/catalogo",
    "/catalogo/identificacion",
    LAMINATOR_PATH,
    "/carrito",
    "/contacto",
    "/terminos",
  ]) {
    const policy = (await request.get(path)).headers()["content-security-policy"];
    expect(cspDirective(policy, "frame-src"), path).toBe(
      "https://www.youtube-nocookie.com https://player.vimeo.com",
    );
    expect(cspDirective(policy, "media-src"), path).toBe(
      "'self' https://sehqyucqizmfbfkphgpy.supabase.co",
    );
    // Lo demás no se abre: sin miniaturas de terceros (img-src) ni conexiones nuevas (connect-src).
    expect(cspDirective(policy, "default-src"), path).toBe("'self'");
    expect(cspDirective(policy, "img-src"), path).toBe("'self' data: blob:");
    expect(cspDirective(policy, "connect-src"), path).toBe("'self'");
    expect(cspDirective(policy, "frame-ancestors"), path).toBe("'none'");
  }
});

test("un producto inexistente muestra la página de no encontrado y no se indexa", async ({
  page,
  request,
}) => {
  // Un slug por proyecto: el primero que lo pide llena la caché ISR y cambia lo que ve el segundo.
  const path = `/producto/no-existe-${test.info().project.name}`;
  // El navegador registra el estado de error del propio documento: es lo esperado aquí. Cuando el armazón
  // sale con 200 antes que el "no encontrado", React puede registrar además el error #419 (inestabilidad de
  // la tienda que ya existía: ver el informe); lo que se prueba es la página de no encontrado y el noindex.
  expectConsoleError(page, /status of 404|Minified React error #419/);
  await page.goto(path);
  await expect(page.getByRole("heading", { name: "No encontramos esta página" })).toBeVisible({
    timeout: 10_000,
  });
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  // La primera visita ya envió el armazón con 200 (ADR-0006); desde la segunda responde 404.
  expect((await request.get(path)).status()).toBe(404);
});

test.describe("videos de la ficha (ADR-0021)", () => {
  /** Servicios de video: ninguno recibe una sola petición antes del clic (Ley 1581, rendimiento). */
  const isVideoService = (url: URL) =>
    /(^|\.)(youtube(-nocookie)?\.com|ytimg\.com|googlevideo\.com|ggpht\.com|vimeo\.com|vimeocdn\.com)$/.test(
      url.hostname,
    );

  /** Responde en el acto lo que pidan los servicios de video (sin red real) y anota cada URL. */
  async function captureVideoServices(page: Page) {
    const requested: string[] = [];
    await page.route(isVideoService, async (route) => {
      requested.push(route.request().url());
      await route.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<!doctype html><title>reproductor</title><p>Reproductor de prueba</p>",
      });
    });
    return requested;
  }

  const track = (page: Page) => page.getByLabel("Fotos y videos del producto");

  /** Espera a que la galería termine de deslizarse a la diapositiva `index` (el desplazamiento es suave). */
  const settledOn = (page: Page, index: number) =>
    expect
      .poll(() =>
        track(page).evaluate(
          (element, slide) => Math.abs(element.scrollLeft - slide * element.clientWidth),
          index,
        ),
      )
      // Con un ancho fraccionario, el navegador redondea la posición final a un píxel entero.
      .toBeLessThanOrEqual(1);

  test("la galería pone las fotos primero, la primera como imagen principal, y los videos después", async ({
    page,
  }) => {
    await page.goto(LAMINATOR_PATH);
    const order = await track(page)
      .locator(":scope > div")
      .evaluateAll((slides) =>
        slides.map((slide) => (slide.querySelector("img") ? "foto" : "video")),
      );
    expect(order).toEqual(["foto", "foto", "foto", "video", "video"]);

    const first = galleryPhoto(page, 1);
    await expect(first).toHaveAttribute("fetchpriority", "high");
    await expect(first).toHaveAttribute("loading", "eager");
    await expect(galleryPhoto(page, 2)).not.toHaveAttribute("fetchpriority", "high");
    // La primera foto sigue siendo la imagen del enlace compartido y de los datos estructurados.
    const firstSrc = "/images/productos/laminadora-termica-a3-yatai-yt-320/01.webp";
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      new RegExp(`${firstSrc}$`),
    );
    const jsonLd = await productJsonLd(page);
    expect(jsonLd.image[0]).toMatch(new RegExp(`${firstSrc}$`));
    expect(JSON.stringify(jsonLd)).not.toContain("VideoObject");

    // Las miniaturas siguen el mismo orden: tres fotos y los dos videos con su título.
    const thumbs = await page
      .getByRole("button", { name: /^Ver (foto|video)/ })
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-label")));
    expect(thumbs).toEqual([
      "Ver foto 1",
      "Ver foto 2",
      "Ver foto 3",
      "Ver video 1: Demostración en YouTube",
      "Ver video 2: Demostración en Vimeo",
    ]);
  });

  test("no hay peticiones a YouTube ni a Vimeo hasta pulsar reproducir, y el reproductor se desmonta al cambiar", async ({
    page,
  }) => {
    const requested = await captureVideoServices(page);
    // Se anota todo lo que sale a otro sitio, no solo los servicios de video conocidos.
    const outside: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (/^https?:$/.test(url.protocol) && url.hostname !== "localhost") outside.push(url.href);
    });

    await page.goto(LAMINATOR_PATH);
    await expect(galleryPhoto(page, 1)).toBeVisible();
    // Las fachadas existen, pero sin reproductor.
    const play = page.getByRole("button", { name: "Reproducir video: Demostración en YouTube" });
    await expect(play).toHaveCount(1);
    await expect(page.getByRole("button", { name: /^Reproducir video: / })).toHaveCount(2);
    await expect(page.locator("iframe")).toHaveCount(0);
    await expect(page.locator("video")).toHaveCount(0);
    await page.waitForLoadState("networkidle");
    expect(requested, "antes del clic").toEqual([]);
    expect(outside, "antes del clic").toEqual([]);

    // Se llega al primer video como lo haría una persona: con su miniatura.
    const thumb = page.getByRole("button", { name: "Ver video 1: Demostración en YouTube" });
    await thumb.click();
    await expect(thumb).toHaveAttribute("aria-current", "true");
    await settledOn(page, 3);
    await expect(play).toBeInViewport({ ratio: 1 });
    expect(requested, "al ver la fachada").toEqual([]);

    // El reproductor ocupa el lugar de la fachada sin mover la página (CLS 0).
    const title = page.getByRole("heading", { level: 1 });
    const before = { stage: await track(page).boundingBox(), title: await title.boundingBox() };
    await play.click();

    const frame = page.locator("iframe");
    await expect(frame).toHaveCount(1);
    await expect(frame).toHaveAttribute("title", "Demostración en YouTube");
    await expect(frame).toHaveAttribute(
      "src",
      /^https:\/\/www\.youtube-nocookie\.com\/embed\/M7lc1UVf-VE\?/,
    );
    const src = new URL((await frame.getAttribute("src")) ?? "");
    expect(src.searchParams.get("autoplay")).toBe("1");
    await expect(frame).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    await expect(frame).toHaveAttribute("allow", /autoplay/);
    // La CSP deja cargar el marco: la respuesta de prueba llega hasta la página.
    await expect(page.frameLocator("iframe").getByText("Reproductor de prueba")).toBeVisible();
    expect(requested).toHaveLength(1);
    expect(requested[0]).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/M7lc1UVf-VE\?/);
    expect(outside).toEqual(requested);
    expect({ stage: await track(page).boundingBox(), title: await title.boundingBox() }).toEqual(
      before,
    );

    // Al cambiar de miniatura, el reproductor se desmonta y la fachada vuelve.
    await page.getByRole("button", { name: "Ver foto 1" }).click();
    await expect(frame).toHaveCount(0);
    await expect(play).toHaveCount(1);
    await expect(page.locator("video")).toHaveCount(0);
  });

  test("el video de Vimeo se reproduce con 'no rastrear' y el de YouTube deja de sonar al pasar a él", async ({
    page,
  }) => {
    const requested = await captureVideoServices(page);
    await page.goto(LAMINATOR_PATH);
    await expect(galleryPhoto(page, 1)).toBeVisible();

    const youtubeThumb = page.getByRole("button", { name: "Ver video 1: Demostración en YouTube" });
    await youtubeThumb.click();
    await settledOn(page, 3);
    await page.getByRole("button", { name: "Reproducir video: Demostración en YouTube" }).click();
    await expect(page.locator("iframe")).toHaveAttribute("title", "Demostración en YouTube");

    // Pasar al siguiente video detiene el anterior; el nuevo sigue como fachada hasta pulsarlo.
    const vimeoThumb = page.getByRole("button", { name: "Ver video 2: Demostración en Vimeo" });
    await vimeoThumb.click();
    await expect(vimeoThumb).toHaveAttribute("aria-current", "true");
    await expect(page.locator("iframe")).toHaveCount(0);
    await settledOn(page, 4);
    expect(requested.filter((url) => url.includes("vimeo"))).toEqual([]);

    await page.getByRole("button", { name: "Reproducir video: Demostración en Vimeo" }).click();
    const frame = page.locator("iframe");
    await expect(frame).toHaveAttribute("title", "Demostración en Vimeo");
    const src = new URL((await frame.getAttribute("src")) ?? "");
    expect(src.origin + src.pathname).toBe("https://player.vimeo.com/video/76979871");
    expect(src.searchParams.get("dnt")).toBe("1");
    expect(src.searchParams.get("autoplay")).toBe("1");
    await expect(page.frameLocator("iframe").getByText("Reproductor de prueba")).toBeVisible();
    // Ni YouTube ni miniaturas de terceros más allá de lo que se pulsó.
    expect(requested.filter((url) => /ytimg|vimeocdn/.test(url))).toEqual([]);
  });
});

test.describe("celular", () => {
  test.use({ viewport: { width: 320, height: 700 } });

  test("a 320 px ningún elemento se sale de la pantalla", async ({ page }) => {
    // El carrito se revisa con un producto: vacío no muestra la lista ni el resumen.
    for (const reference of ["PF-A4-20", "MC-3001F"]) {
      await page.goto(`/catalogo?q=${reference}`);
      await results(page)
        .getByRole("button", { name: /Agregar/ })
        .click();
      await expect(
        page.getByRole("status").filter({ hasText: "Agregado al carrito" }),
      ).toBeVisible();
    }
    for (const path of [
      "/",
      "/catalogo?oferta=1",
      "/catalogo/impresoras-y-produccion",
      "/catalogo/identificacion",
      MF_4501_PATH,
      MF_4501_CN_PATH,
      COLOR_MFP_PATH,
      LAMINATOR_PATH,
      "/carrito",
      "/contacto",
      "/terminos",
      "/privacidad",
    ]) {
      await page.goto(path);
      // Los resultados del catálogo llegan en streaming: sin esperarlos se mediría solo el esqueleto.
      if (path.startsWith("/catalogo")) {
        await expect(
          page.getByRole("heading", { level: 2, name: /^\d+ resultados?$/ }),
        ).toBeAttached();
      }
      // Con la tipografía definitiva: sin ella, el texto mide distinto y el resultado cambiaría de una vez a otra.
      await page.evaluate(() =>
        Promise.all(
          ["400 14px Roboto", "500 12px Roboto", "700 16px Roboto", "500 28px Inter"].map((font) =>
            document.fonts.load(font, "Importada de segunda áéíóúñ"),
          ),
        ),
      );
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
      // Dentro de la pantalla no basta: una tarjeta de la primera columna también puede derramar su contenido.
      const spilled = await page.evaluate(() =>
        [...document.querySelectorAll("main article")].flatMap((card) => {
          const edge = card.getBoundingClientRect().right + 1;
          return [...card.querySelectorAll("*")]
            .filter((element) => element.getBoundingClientRect().right > edge)
            .map((element) => element.tagName + "." + element.className);
        }),
      );
      expect(spilled, `${path}: contenido fuera de su tarjeta`).toEqual([]);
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
    // Las casillas solo editan un borrador: la URL no cambia hasta "Ver resultados".
    await sheet.getByRole("checkbox", { name: /Importada de segunda/ }).check();
    await sheet.getByRole("checkbox", { name: /Impresoras y producción/ }).check();
    await sheet.getByRole("checkbox", { name: /En oferta/ }).check();
    await sheet.getByRole("checkbox", { name: /En oferta/ }).uncheck();
    await expect(sheet.getByRole("checkbox", { name: /Impresoras y producción/ })).toBeChecked();
    await expect(page).toHaveURL(/\/catalogo$/);
    // Cerrar con Escape descarta el borrador; al reabrir se parte de los filtros aplicados.
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await page.getByRole("button", { name: /^Filtros/ }).click();
    await expect(sheet.getByRole("checkbox", { name: /Importada de segunda/ })).not.toBeChecked();
    // Una sola categoría tiene su página: "Ver resultados" navega una vez y cierra la hoja.
    await sheet.getByRole("checkbox", { name: /Importada de segunda/ }).check();
    await sheet.getByRole("checkbox", { name: /Impresoras y producción/ }).check();
    await sheet.getByRole("button", { name: "Ver resultados" }).click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/\/catalogo\/impresoras-y-produccion\?condicion=used$/);
    // La página nueva parte de lo aplicado y el botón vuelve a mostrar el total.
    await page.getByRole("button", { name: /^Filtros/ }).click();
    await expect(sheet.getByRole("checkbox", { name: /Impresoras y producción/ })).toBeChecked();
    await expect(sheet.getByRole("button", { name: /^Ver \d+ resultados?$/ })).toBeVisible();
    await sheet.getByRole("button", { name: "Cerrar filtros" }).click();
    await expect(sheet).toBeHidden();
  } else {
    const sidebar = page.getByRole("complementary", { name: "Filtros" });
    await sidebar.getByRole("checkbox", { name: /Impresoras y producción/ }).check();
    await expect(page).toHaveURL(/\/catalogo\/impresoras-y-produccion$/);
    await page
      .getByRole("complementary", { name: "Filtros" })
      .getByRole("checkbox", { name: /En oferta/ })
      .check();
    await expect(page).toHaveURL(/\/catalogo\/impresoras-y-produccion\?oferta=1$/);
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
  for (const name of [
    "Inicio",
    "Todo el catálogo",
    "Ofertas vigentes",
    "Equipos reacondicionados",
    "Equipos importados de segunda",
    "Con financiamiento",
    "Contacto y ubicación",
  ]) {
    await expect(menu.getByRole("link", { name, exact: true })).toBeVisible();
  }
  // Las 8 categorías, también las que aún no tienen productos.
  for (const { slug, name } of CATEGORIES) {
    await expect(menu.getByRole("link", { name, exact: true })).toHaveAttribute(
      "href",
      `/catalogo/${slug}`,
    );
  }
  await menu.getByRole("link", { name: "Inicio", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(menu).toBeHidden();

  // Tras navegar desde el menú, este se cerró y un solo clic lo vuelve a abrir.
  await page.getByRole("button", { name: "Abrir menú" }).click();
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Impresoras y producción", exact: true }).click();
  await expect(page).toHaveURL(/\/catalogo\/impresoras-y-produccion$/);
  await expect(menu).toBeHidden();

  // Los accesos por condición usan los rótulos nuevos y filtran por el mismo código de siempre.
  for (const [link, code, label] of [
    ["Equipos reacondicionados", "like_new", "Reacondicionada"],
    ["Equipos importados de segunda", "used", "Importada de segunda"],
  ] as const) {
    await page.getByRole("button", { name: "Abrir menú" }).click();
    await menu.getByRole("link", { name: link, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/catalogo\\?condicion=${code}$`));
    await expect(menu).toBeHidden();
    await expect(
      page.getByRole("main").getByRole("link", { name: label, exact: true }),
    ).toHaveAttribute("aria-current", "true");
  }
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
  await page.goto(MF_4501_PATH);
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
  await filters.getByRole("checkbox", { name: /Importada de segunda/ }).check();
  await filters.getByRole("checkbox", { name: /En oferta/ }).check();
  // En la hoja del celular las casillas son un borrador: se aplica con "Ver resultados".
  if (isMobile) await filters.getByRole("button", { name: "Ver resultados" }).click();
  await expect(page).toHaveURL(/\/catalogo\?condicion=used&oferta=1$/);
  if (isMobile) await page.getByRole("button", { name: /^Filtros/ }).click();
  await expect(filters.getByRole("checkbox", { name: /Importada de segunda/ })).toBeChecked();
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

test.describe("aceptación al pedir", () => {
  test.use({ legalConsent: false });

  const notice = (page: Page) => page.getByRole("dialog", { name: "Antes de enviar tu pedido" });
  const acceptance = (page: Page) =>
    notice(page).getByRole("button", { name: "Aceptar y continuar a WhatsApp" });
  const accept = async (page: Page) => {
    await notice(page).getByRole("checkbox", { name: "Acepto los Términos y condiciones" }).check();
    await notice(page).getByRole("checkbox", { name: "Acepto la Política de privacidad" }).check();
    await acceptance(page).click();
  };
  const interceptChat = async (page: Page) => {
    await page.route("https://wa.me/**", async (route) => {
      await route.fulfill({ status: 200, contentType: "text/html", body: "<p>WhatsApp</p>" });
    });
  };

  test("se puede navegar, buscar, filtrar y agregar al carrito sin ningún diálogo", async ({
    page,
  }) => {
    for (const path of [
      "/#gestion-x7k2",
      "/catalogo",
      "/catalogo/papeleria",
      "/producto/papel-fotografico-brillante-a4-pf-a4-20",
      "/carrito",
    ]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeAttached();
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
    await page.goto("/");
    const search = page.getByRole("searchbox", { name: "Buscar en la tienda" });
    await search.fill("PF-A4-20");
    await search.press("Enter");
    await expect(results(page).getByRole("article")).toHaveCount(1);
    await expect(notice(page)).toHaveCount(0);
    await results(page)
      .getByRole("button", { name: /Agregar/ })
      .click();
    await expect(cartCount(page, 1)).toBeVisible();
    await expect(notice(page)).toHaveCount(0);
    await page.goto("/catalogo?condicion=nuevo&oferta=1");
    await expect(results(page).getByRole("article").first()).toBeVisible();
    await expect(notice(page)).toHaveCount(0);
  });

  test("carrito: pide las dos casillas, permite cancelar y continúa solo con el mismo pedido", async ({
    page,
    context,
  }) => {
    await interceptChat(page);
    await page.goto("/catalogo?q=PF-A4-20");
    await results(page)
      .getByRole("button", { name: /Agregar/ })
      .click();
    await expect(cartCount(page, 1)).toBeVisible();
    await page.goto("/carrito");
    await page.getByRole("button", { name: /Una unidad más de Papel/ }).click();
    await expect(page.getByLabel(/Cantidad de Papel/)).toHaveText("2");
    const send = page.getByRole("button", { name: "Enviar pedido por WhatsApp" });
    await send.click();
    const dialog = notice(page);
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(
      "Para enviar tu pedido por WhatsApp, acepta nuestros Términos y condiciones y nuestra Política de privacidad. Puedes leerlos antes; se abren en otra pestaña.",
    );
    const terms = dialog.getByRole("checkbox", { name: "Acepto los Términos y condiciones" });
    const privacy = dialog.getByRole("checkbox", { name: "Acepto la Política de privacidad" });
    await expect(terms).not.toBeChecked();
    await expect(privacy).not.toBeChecked();
    await expect(acceptance(page)).toBeDisabled();
    await expect(dialog.getByText("Marca las dos casillas para continuar.")).toBeVisible();
    for (const [name, href] of [
      [/Leer los Términos y condiciones/, "/terminos"],
      [/Leer la Política de privacidad/, "/privacidad"],
    ] as const) {
      const link = dialog.getByRole("link", { name });
      await expect(link).toHaveAttribute("href", href);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    // El modal nativo impide enfocar el contenido de atrás.
    for (let step = 0; step < 8; step++) {
      await page.keyboard.press("Tab");
      expect(
        await page.evaluate(
          () =>
            document.activeElement === document.body ||
            Boolean(document.activeElement?.closest("dialog")),
        ),
      ).toBe(true);
    }
    for (const method of ["Escape", "Cancelar"]) {
      await terms.check();
      if (method === "Escape") await page.keyboard.press("Escape");
      else await dialog.getByRole("button", { name: "Cancelar" }).click();
      await expect(dialog).toHaveCount(0);
      await expect(page).toHaveURL(/\/carrito$/);
      await expect(send).toBeFocused();
      expect(
        (await context.cookies()).find(({ name }) => name === LEGAL_CONSENT_COOKIE),
      ).toBeUndefined();
      await send.click();
      await expect(terms).not.toBeChecked();
      await expect(privacy).not.toBeChecked();
    }
    await terms.check();
    await expect(acceptance(page)).toBeDisabled();
    await privacy.check();
    await expect(dialog.getByText("Marca las dos casillas para continuar.")).toHaveCount(0);
    await expect(acceptance(page)).toBeEnabled();
    await acceptance(page).click();
    await page.waitForURL(/^https:\/\/wa\.me\//);
    const message = new URL(page.url()).searchParams.get("text") ?? "";
    expect(message).toContain("Ref: PF-A4-20");
    expect(message).toContain("Cantidad: 2 · Precio: $ 17.000 c/u");
    const cookie = (await context.cookies()).find(({ name }) => name === LEGAL_CONSENT_COOKIE);
    expect(cookie?.value).toBe(legalConsentValue(CURRENT_LEGAL_VERSIONS));
    expect(cookie).toMatchObject({ path: "/", sameSite: "Lax", httpOnly: false, secure: false });
    expect(cookie?.expires).toBeGreaterThan(Date.now() / 1000 + 364 * 24 * 60 * 60);
  });

  for (const buttonName of ["Pedir por WhatsApp", "Pedir"]) {
    test(`ficha: ${buttonName} continúa con la cantidad elegida; agregar no pide aceptar`, async ({
      page,
      isMobile,
    }) => {
      test.skip(buttonName === "Pedir" && !isMobile, "La barra fija solo existe en celular.");
      await interceptChat(page);
      await openProduct(page, "PF-A4-20", /Papel fotográfico brillante A4/);
      await page.getByRole("button", { name: "Una unidad más" }).click();
      await buyBox(page).getByRole("button", { name: "Agregar al carrito" }).click();
      await expect(cartCount(page, 2)).toBeVisible();
      await expect(notice(page)).toHaveCount(0);
      if (buttonName === "Pedir") await page.evaluate(() => window.scrollTo(0, 0));
      await page.getByRole("button", { name: buttonName, exact: true }).click();
      await expect(notice(page)).toBeVisible();
      await accept(page);
      await page.waitForURL(/^https:\/\/wa\.me\//);
      const message = new URL(page.url()).searchParams.get("text") ?? "";
      expect(message).toContain("Ref: PF-A4-20");
      expect(message).toContain("Cantidad: 2 · Precio: $ 17.000 c/u");
    });
  }

  test("el destacado pide aceptar y continúa con una unidad", async ({ page }) => {
    await interceptChat(page);
    await page.goto("/");
    await expect(notice(page)).toHaveCount(0);
    await page.getByRole("button", { name: "Pedir por WhatsApp" }).click();
    await expect(notice(page)).toBeVisible();
    await accept(page);
    await page.waitForURL(/^https:\/\/wa\.me\//);
    expect(new URL(page.url()).searchParams.get("text")).toContain("Cantidad: 1");
  });

  test("una versión anterior de cualquiera de los documentos pregunta al pedir, nunca al entrar", async ({
    page,
    context,
    baseURL,
  }) => {
    for (const outdated of [
      { ...CURRENT_LEGAL_VERSIONS, terms: "2020-01-01" },
      { ...CURRENT_LEGAL_VERSIONS, privacy: "2020-01-01" },
    ]) {
      await context.addCookies([
        { name: LEGAL_CONSENT_COOKIE, value: legalConsentValue(outdated), url: baseURL ?? "" },
      ]);
      await page.goto("/");
      await expect(notice(page)).toHaveCount(0);
      await page.getByRole("button", { name: "Pedir por WhatsApp" }).click();
      await expect(notice(page)).toBeVisible();
      await notice(page).getByRole("button", { name: "Cancelar" }).click();
      expect(
        (await context.cookies()).find(({ name }) => name === LEGAL_CONSENT_COOKIE)?.value,
      ).toBe(legalConsentValue(outdated));
    }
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
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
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
  });

  test("el HTML del servidor trae la página completa y no el aviso (buscadores, hidratación)", async ({
    request,
  }) => {
    const html = await (await request.get("/")).text();
    // React separa con un comentario el texto fijo de la ciudad: se busca la parte fija.
    expect(html).toContain("Impresoras, guillotinas, laminadoras, tóner y papelería en");
    expect(html).not.toContain("Antes de enviar tu pedido");
  });
});

/*
 * Regresión de las capturas del dueño (ADR-0016, 2026-11-06): la última fila de tarjetas se sobreponía al
 * título "Compra por condición" y al pie, el botón "Subir" tapaba la última línea del pie, y el precio de
 * ocho dígitos se salía de su tarjeta a 1024 px.
 */
test.describe("tarjetas sin solaparse con lo que sigue (celular de 390 px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  /** Borde inferior de la tarjeta visible más baja de la lista (en coordenadas de la página). */
  const lowestCardBottom = (list: Locator) =>
    list.evaluate((ul) =>
      Math.max(
        ...[...ul.querySelectorAll("li > article")].map(
          (card) => card.getBoundingClientRect().bottom + window.scrollY,
        ),
      ),
    );

  test("en el inicio, 'Algunos de nuestros productos' termina antes de 'Compra por condición'", async ({
    page,
  }) => {
    await page.goto("/");
    const list = page.getByRole("list", { name: "Algunos de nuestros productos" });
    await expect(list.getByRole("article").first()).toBeVisible();
    const heading = page.getByRole("heading", { name: "Compra por condición" });
    const headingTop = await heading.evaluate(
      (h) => h.getBoundingClientRect().top + window.scrollY,
    );
    expect(await lowestCardBottom(list)).toBeLessThanOrEqual(headingTop);
  });

  test("en el catálogo, la última tarjeta queda por encima del pie y el pie se lee entero", async ({
    page,
  }) => {
    await page.goto("/catalogo");
    await expect(results(page).getByRole("article").first()).toBeVisible();
    const footer = page.getByRole("contentinfo");
    const footerTop = await footer.evaluate((f) => f.getBoundingClientRect().top + window.scrollY);
    expect(await lowestCardBottom(results(page))).toBeLessThanOrEqual(footerTop);

    // Al llegar al final aparece "Volver arriba": no puede tapar ninguna línea de texto del pie.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const toTop = page.getByRole("button", { name: "Volver arriba" });
    await expect(toTop).toBeVisible();
    const covered = await page.evaluate(() => {
      const floating = [
        ...document.querySelectorAll(
          '[aria-label="Volver arriba"], [aria-label="Escríbenos por WhatsApp"]',
        ),
      ].map((element) => element.getBoundingClientRect());
      const footerElement = document.querySelector("footer");
      if (footerElement === null) return -1;
      let hits = 0;
      const walker = document.createTreeWalker(footerElement, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
        if (!node.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const line of range.getClientRects()) {
          hits += floating.filter(
            (box) =>
              box.left < line.right &&
              box.right > line.left &&
              box.top < line.bottom &&
              box.bottom > line.top,
          ).length;
        }
      }
      return hits;
    });
    expect(covered).toBe(0);
  });
});

test.describe("precio largo dentro de su tarjeta (1024 px)", () => {
  test.use({ viewport: { width: 1024, height: 800 } });

  for (const path of ["/catalogo", "/"]) {
    test(`en ${path} la cifra no pasa del borde derecho de la tarjeta`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("main").getByRole("article").first()).toBeVisible();
      const overflow = await page.evaluate(() => {
        const worst: number[] = [];
        for (const card of document.querySelectorAll("main li > article")) {
          const amount = card.querySelector("p:has(> .sr-only)");
          if (amount === null || card.getBoundingClientRect().width === 0) continue;
          const right = Math.max(
            ...[...amount.children].map((c) => c.getBoundingClientRect().right),
          );
          worst.push(right - card.getBoundingClientRect().right);
        }
        return { cards: worst.length, max: Math.max(...worst) };
      });
      // La demostración incluye precios de ocho dígitos ($31.410.000, $14.628.000, $10.400.000).
      expect(overflow.cards).toBeGreaterThan(3);
      expect(overflow.max).toBeLessThanOrEqual(0);
    });
  }
});

test.describe("carrusel de ofertas en celular (390 px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("solo se desliza de lado y la tercera tarjeta asoma para avisar que hay más", async ({
    page,
  }) => {
    await page.goto("/");
    const rail = page.getByRole("list", { name: "Ofertas vigentes" });
    // Otras pruebas (panel) crean descuentos en el mismo catálogo en memoria: puede haber más de tres.
    await expect.poll(() => rail.getByRole("article").count()).toBeGreaterThanOrEqual(3);
    const measures = await rail.evaluate((ul) => {
      const third = ul.children[2]?.getBoundingClientRect();
      return {
        scrollHeight: ul.scrollHeight,
        clientHeight: ul.clientHeight,
        overflowY: getComputedStyle(ul).overflowY,
        peek: window.innerWidth - (third?.left ?? window.innerWidth),
      };
    });
    // Sin recorrido vertical propio: el gesto vertical siempre es de la página.
    expect(measures.overflowY).toBe("hidden");
    expect(measures.scrollHeight).toBe(measures.clientHeight);
    // Ni una astilla de unos píxeles ni media tarjeta: un asomo claro.
    expect(measures.peek).toBeGreaterThanOrEqual(20);
    expect(measures.peek).toBeLessThanOrEqual(60);
  });
});
