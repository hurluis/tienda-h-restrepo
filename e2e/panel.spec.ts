import { crc32, deflateSync } from "node:zlib";

import { type BrowserContext, expect, type Page, test } from "@playwright/test";

import { PANEL_DEMO_ACCOUNT } from "../playwright.config";
import {
  CURRENT_LEGAL_VERSIONS,
  LEGAL_CONSENT_COOKIE,
  legalConsentValue,
} from "../src/app/(store)/_components/legal-consent-cookie";
import { panelRoutes } from "../src/shared/config/panel-routes";
import { routes } from "../src/shared/config/routes";
import { formatCop } from "../src/shared/kernel";

/*
 * Recorridos del panel de administración (ADR-0020) sobre la compilación de producción, con la cuenta de
 * demostración y el catálogo en memoria. Comparten el servidor con la suite de la tienda y corren a la vez
 * en celular y escritorio: cada prueba que escribe usa productos o categorías que la otra suite no revisa,
 * y uno distinto por proyecto, para no depender del orden ni pisarse.
 */

const SESSION_COOKIE = "__Secure-jhr-panel";

// Ninguna página debe registrar errores en la consola: con la CSP del panel, un script sin nonce los produce.
const consoleErrors = new WeakMap<Page, string[]>();
const expectedConsoleErrors = new WeakMap<Page, RegExp>();
const expectConsoleError = (page: Page, pattern: RegExp) =>
  expectedConsoleErrors.set(page, pattern);

test.beforeEach(async ({ page, context, baseURL }) => {
  const errors: string[] = [];
  consoleErrors.set(page, errors);
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  // En la tienda, el aviso de los Términos no tapa lo que se revisa.
  await context.addCookies([
    {
      name: LEGAL_CONSENT_COOKIE,
      value: legalConsentValue(CURRENT_LEGAL_VERSIONS),
      url: baseURL ?? "",
    },
  ]);
});

test.afterEach(({ page }) => {
  const expected = expectedConsoleErrors.get(page);
  const unexpected = (consoleErrors.get(page) ?? []).filter((error) => !expected?.test(error));
  expect(unexpected, "errores en la consola del navegador").toEqual([]);
});

/** Uno por proyecto: las dos corridas comparten el servidor y su catálogo en memoria. */
const perProject = <T>(onMobile: T, onDesktop: T): T =>
  test.info().project.name === "movil" ? onMobile : onDesktop;

/** Nombre único de un producto creado por la prueba, también si se reintenta o se repite. */
const productName = (base: string) =>
  `${base} ${perProject("celular", "escritorio")} ${Math.random().toString(36).slice(2, 7)}`;

/** La cookie de sesión tal como la guardaría el servidor, para probar con una ajena o vieja. */
const panelCookie = (value: string) => ({
  name: SESSION_COOKIE,
  value,
  domain: "localhost",
  path: panelRoutes.home(),
  httpOnly: true,
  secure: true,
  sameSite: "Strict" as const,
});

async function signIn(page: Page) {
  await page.goto(panelRoutes.signIn());
  await page.getByLabel("Correo").fill(PANEL_DEMO_ACCOUNT.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(PANEL_DEMO_ACCOUNT.password);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(panelRoutes.home());
  await expect(page.getByRole("heading", { level: 1, name: "Productos" })).toBeVisible();
}

const sessionCookie = async (context: BrowserContext) =>
  (await context.cookies()).find(({ name }) => name === SESSION_COOKIE);

/** Una fila de la lista del panel, buscada por nombre o referencia. */
async function findRow(page: Page, text: string) {
  await page.getByRole("searchbox", { name: "Buscar por nombre o referencia" }).fill(text);
  const row = page.getByRole("main").getByRole("listitem").filter({ hasText: text });
  await expect(row).toHaveCount(1);
  return row;
}

/** Un PNG de un solo color, armado aquí: el panel lo reduce a 1200 px y lo sube como WebP. */
function solidPng(width: number, height: number): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8 bits por canal, RGB
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(width * 3, 0x60)]);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(Array.from({ length: height }, () => row)))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** Crea un producto con lo mínimo (A2) y deja la página en su editor. Devuelve su ficha pública. */
async function createProduct(page: Page, name: string, price: string) {
  await page.goto(panelRoutes.newProduct());
  await expect(page.getByRole("heading", { level: 1, name: "Nuevo producto" })).toBeVisible();
  await page.getByLabel("Nombre").fill(name);
  await page.getByLabel(/^Precio/).fill(price);
  await page.getByLabel("Categoría", { exact: true }).selectOption({ label: "Impresoras" });
  await page.locator('input[type="file"]').setInputFiles({
    name: "equipo.png",
    mimeType: "image/png",
    buffer: solidPng(48, 32),
  });
  await expect(page.getByRole("img", { name: "Foto 1" })).toBeVisible();
  await page.getByRole("button", { name: "Crear producto" }).click();
  await expect(page).toHaveURL(/\/trastienda-k7m2q9\/productos\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  const href = await page.getByRole("link", { name: /Ver en la tienda/ }).getAttribute("href");
  expect(href).toMatch(/^\/producto\/[a-z0-9-]+$/);
  return href ?? "";
}

async function productJsonLd(page: Page) {
  return JSON.parse(
    (await page.locator('script[type="application/ld+json"]').first().textContent()) ?? "{}",
  );
}

test.describe("acceso al panel (sección 3.1)", () => {
  test("sin sesión, cualquier página del panel lleva al ingreso", async ({ page, request }) => {
    const pages = [
      panelRoutes.home(),
      panelRoutes.newProduct(),
      panelRoutes.product("il-6001"),
      panelRoutes.bulkDiscount(),
    ];
    for (const path of pages) {
      // Al abrir la página, el servidor redirige antes de armarla, también sin JavaScript.
      const response = await request.get(path, {
        headers: { accept: "text/html" },
        maxRedirects: 0,
      });
      expect(response.status(), path).toBe(307);
      expect(response.headers()["location"], path).toBe(panelRoutes.signIn());
      await page.goto(path);
      await expect(page).toHaveURL(panelRoutes.signIn());
      await expect(page.getByRole("heading", { name: "Panel de administración" })).toBeVisible();
    }
    // Una cookie inventada no abre nada: la valida el servidor.
    await page.context().addCookies([panelCookie("ab".repeat(32))]);
    await page.goto(panelRoutes.home());
    await expect(page).toHaveURL(panelRoutes.signIn());
    await expect(page.getByRole("button", { name: "Salir" })).toHaveCount(0);
  });

  test("una contraseña equivocada o un correo que no existe dan el mismo error", async ({
    page,
  }) => {
    // Un origen propio por proyecto: los fallos no cuentan para el límite de intentos de las demás pruebas.
    await page.setExtraHTTPHeaders({
      "x-forwarded-for": perProject("203.0.113.21", "203.0.113.22"),
    });
    await page.goto(panelRoutes.signIn());
    for (const email of [PANEL_DEMO_ACCOUNT.email, "nadie@tienda.test"]) {
      await page.getByLabel("Correo").fill(email);
      await page.getByLabel("Contraseña", { exact: true }).fill("no-es-la-clave-del-panel");
      await page.getByRole("button", { name: "Ingresar" }).click();
      await expect(page.getByRole("main").getByRole("alert")).toHaveText(
        "Correo o contraseña incorrectos. Revísalos e inténtalo de nuevo.",
      );
      await expect(page.getByLabel("Correo")).toHaveValue(email);
      await expect(page).toHaveURL(panelRoutes.signIn());
    }
    expect(await sessionCookie(page.context())).toBeUndefined();
  });

  test("el ingreso abre el panel con una cookie segura solo para su ruta", async ({ page }) => {
    await signIn(page);
    const cookie = await sessionCookie(page.context());
    expect(cookie).toMatchObject({
      path: panelRoutes.home(),
      httpOnly: true,
      secure: true,
      sameSite: "Strict",
    });
    await expect(page.getByRole("button", { name: "Salir" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Ver tienda" })).toHaveAttribute(
      "href",
      routes.home(),
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
    // Con sesión, el ingreso ya no tiene nada que hacer.
    await page.goto(panelRoutes.signIn());
    await expect(page).toHaveURL(panelRoutes.home());
    // Un producto que no existe muestra el aviso del panel, sin salir de él.
    await page.goto(panelRoutes.product("no-existe"));
    await expect(page.getByRole("heading", { name: "No encontramos esta página" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Salir" })).toBeVisible();
  });

  test("el panel lleva su CSP con nonce y fuera de cachés; la tienda conserva la suya", async ({
    page,
  }) => {
    await signIn(page);
    const panelHeaders = async () => (await page.request.get(panelRoutes.home())).headers();
    const [first, second] = [await panelHeaders(), await panelHeaders()];
    const directive = (headers: Record<string, string>, name: string) =>
      new RegExp(`(?:^|; )${name} ([^;]*)`).exec(headers["content-security-policy"] ?? "")?.[1];
    const nonce = (headers: Record<string, string>) =>
      /'nonce-([^']+)'/.exec(directive(headers, "script-src") ?? "")?.[1];
    expect(directive(first, "script-src")).toMatch(/^'self' 'nonce-[^']+' 'strict-dynamic'$/);
    expect(directive(first, "form-action")).toBe("'self'");
    expect(directive(first, "frame-ancestors")).toBe("'none'");
    expect(nonce(first)).toBeDefined();
    expect(nonce(first)).not.toBe(nonce(second));
    expect(first["x-robots-tag"]).toBe("noindex, nofollow");
    expect(first["cache-control"]).toContain("no-store");
    expect(first["x-frame-options"]).toBe("DENY");

    const store = (await page.request.get(routes.home())).headers();
    expect(directive(store, "script-src")).toBe("'self' 'unsafe-inline'");
    expect(directive(store, "form-action")).toBe("'self' https://wa.me https://api.whatsapp.com");
    expect(store["x-robots-tag"]).toBeUndefined();
  });

  test("salir cierra la sesión: sin volver a ingresar no se entra, ni con la cookie vieja", async ({
    page,
    context,
  }) => {
    await signIn(page);
    const old = await sessionCookie(context);
    await page.getByRole("button", { name: "Salir" }).click();
    await expect(page).toHaveURL(panelRoutes.signIn());
    await expect(page.getByRole("button", { name: "Salir" })).toHaveCount(0);
    expect(await sessionCookie(context)).toBeUndefined();

    await page.goto(panelRoutes.home());
    await expect(page).toHaveURL(panelRoutes.signIn());
    // La sesión se cerró en el servidor: la cookie copiada antes de salir ya no sirve.
    await context.addCookies([panelCookie(old?.value ?? "")]);
    await page.goto(panelRoutes.product("il-6001"));
    await expect(page).toHaveURL(panelRoutes.signIn());
  });
});

test.describe("cambios desde el panel que ve la tienda", () => {
  test("un cambio rápido de precio se ve en la ficha pública (A7)", async ({ page }) => {
    const { reference, price } = perProject(
      { reference: "IL-6001", price: 5_123_400 },
      { reference: "IC-2701", price: 2_987_600 },
    );
    await signIn(page);
    const row = await findRow(page, reference);
    await row.getByRole("button", { name: /editar el precio/ }).click();
    await row.getByLabel(/Nuevo precio/).fill(String(price));
    await row.getByRole("button", { name: "Guardar" }).click();
    await expect(row.getByRole("button", { name: /editar el precio/ })).toContainText(
      formatCop(price),
    );

    await page.goto(`${routes.catalog()}?q=${reference}`);
    await page
      .getByRole("list", { name: "Resultados del catálogo" })
      .getByRole("link")
      .first()
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect((await productJsonLd(page)).offers.price).toBe(price);
  });

  test("crear un producto con foto lo publica en la tienda (A2)", async ({ page }) => {
    const name = productName("Impresora de prueba");
    await signIn(page);
    const productHref = await createProduct(page, name, "$ 1.450.000");

    // La foto se sirve desde la tienda, inmutable y con su tipo.
    const src = await page.locator('input[name="imageSrc"]').first().inputValue();
    expect(src).toMatch(/^\/fotos\/[0-9a-f-]{36}$/);
    const photo = await page.request.get(src);
    expect(photo.status()).toBe(200);
    expect(photo.headers()["content-type"]).toBe("image/webp");
    expect(photo.headers()["cache-control"]).toBe("public, max-age=31536000, immutable");
    expect(photo.headers()["x-content-type-options"]).toBe("nosniff");
    for (const missing of ["/fotos/00000000-0000-4000-8000-000000000000", "/fotos/no-es-un-id"]) {
      expect((await page.request.get(missing)).status(), missing).toBe(404);
    }

    await page.goto(`${routes.catalog()}?q=${encodeURIComponent(name)}`);
    const card = page.getByRole("list", { name: "Resultados del catálogo" }).getByRole("article");
    await expect(card).toHaveCount(1);
    await expect(card.getByRole("heading")).toHaveText(name);
    await page.goto(productHref);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    const jsonLd = await productJsonLd(page);
    expect(jsonLd.offers.price).toBe(1_450_000);
    expect(jsonLd.image).toEqual(expect.arrayContaining([expect.stringContaining(src)]));
  });

  test("ocultar un producto lo saca del catálogo público (A3)", async ({ page, request }) => {
    const name = productName("Impresora para ocultar");
    await signIn(page);
    const productHref = await createProduct(page, name, "990000");
    expect((await request.get(productHref)).status()).toBe(200);

    await page.goto(panelRoutes.home());
    const row = await findRow(page, name);
    const visible = row.getByRole("button", { name: "Visible" });
    await expect(visible).toHaveAttribute("aria-pressed", "true");
    await visible.click();
    await expect(visible).toHaveAttribute("aria-pressed", "false");
    await expect(row.getByText("Oculto", { exact: true })).toBeVisible();

    await page.goto(`${routes.catalog()}?q=${encodeURIComponent(name)}`);
    await expect(
      page.getByRole("heading", { name: "No hay productos con esos filtros" }),
    ).toBeVisible();
    // La ficha deja de existir. El navegador registra el 404 del propio documento: es lo esperado.
    expectConsoleError(page, /status of 404/);
    await page.goto(productHref);
    await expect(page.getByRole("heading", { name: "No encontramos esta página" })).toBeVisible();
  });

  test("descuento a una categoría con vista previa (A13)", async ({ page }) => {
    const { label, slug } = perProject(
      { label: "Gran formato", slug: "gran-formato" },
      { label: "Producción", slug: "produccion" },
    );
    await signIn(page);
    await page.getByRole("link", { name: "Descuento a varios" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Descuento a varios productos" }),
    ).toBeVisible();
    await expect(page.getByRole("radio", { name: "Toda una categoría" })).toBeChecked();
    await page.getByLabel("Categoría", { exact: true }).selectOption({ label });
    await page.getByLabel("Descuento (%)").fill("15");

    const preview = page.getByRole("region", { name: "Vista previa" });
    await expect(preview).toContainText(/El descuento se aplicará a (\d+) de \1 productos?\./);
    const items = preview.getByRole("listitem");
    const count = await items.count();
    expect(count).toBeGreaterThan(0);
    for (const item of await items.all()) await expect(item).toContainText("(-15 %)");

    await page.getByRole("button", { name: "Aplicar descuento" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Descuento aplicado" })).toHaveText(
      `Descuento aplicado a ${count} ${count === 1 ? "producto" : "productos"}.`,
    );

    await page.goto(routes.category(slug));
    const cards = page.getByRole("list", { name: "Resultados del catálogo" }).getByRole("article");
    await expect(cards).toHaveCount(count);
    for (const card of await cards.all()) await expect(card.getByText("-15 %")).toBeVisible();
  });
});
