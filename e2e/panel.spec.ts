import { readFile } from "node:fs/promises";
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
 * en celular y escritorio: cada prueba que escribe crea su propio producto (con nombre único) o usa una
 * categoría que la otra suite no revisa, y una distinta por proyecto, para no depender del orden ni pisarse.
 * Nunca se escribe en las categorías vacías (identificación, tóneres, argolladoras, equipos de oficina): la
 * tienda prueba que sigan vacías.
 */

const SESSION_COOKIE = "__Secure-jhr-panel";

/** Un archivo de video del almacenamiento de la tienda: la única ruta de archivos que admite la CSP (ADR-0021). */
const FILE_VIDEO_URL =
  "https://sehqyucqizmfbfkphgpy.supabase.co/storage/v1/object/public/videos/prueba.mp4";
/** Un enlace de video de un sitio que la tienda no admite. */
const UNSUPPORTED_VIDEO_URL = "https://ejemplo.com/v.mp4";
/** Un enlace de YouTube: el origen de video que más se pega en el editor. */
const YOUTUBE_VIDEO_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

// Ninguna página debe registrar errores en la consola: con la CSP del panel, un script sin nonce los produce.
const consoleErrors = new WeakMap<Page, string[]>();
const expectedConsoleErrors = new WeakMap<Page, RegExp>();
const expectConsoleError = (page: Page, pattern: RegExp) =>
  expectedConsoleErrors.set(page, pattern);

test.beforeEach(async ({ page, context, baseURL }) => {
  const errors: string[] = [];
  consoleErrors.set(page, errors);
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`${message.text()} (${page.url()})`);
  });
  page.on("pageerror", (error) => errors.push(`${error.message} (${page.url()})`));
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
  await page
    .getByLabel("Categoría", { exact: true })
    .selectOption({ label: "Impresoras y producción" });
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

// La ficha publica varios bloques JSON-LD (negocio, sitio, producto, migas): se busca el del producto.
async function productJsonLd(page: Page) {
  const nodes = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) => scripts.map((script) => JSON.parse(script.textContent ?? "{}")));
  return nodes.find((node) => node["@type"] === "Product") ?? {};
}

test.describe("acceso al panel (sección 3.1)", () => {
  test("sin sesión, cualquier página del panel lleva al ingreso", async ({ page, request }) => {
    const pages = [
      panelRoutes.home(),
      panelRoutes.newProduct(),
      panelRoutes.product("mf-4501"),
      panelRoutes.bulkDiscount(),
      panelRoutes.variants(),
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

    // Los reproductores de YouTube y Vimeo son de la ficha pública: el panel no los admite, ni en la lista
    // ni en el editor de un producto. El almacenamiento de videos de la tienda sí, y solo en dos directivas
    // (ADR-0023): `connect-src`, para subir un archivo con la URL firmada, y `media-src`, para la vista
    // previa del video subido. Nada más del panel se abre a Supabase.
    const storage = "https://sehqyucqizmfbfkphgpy.supabase.co";
    for (const path of [panelRoutes.home(), panelRoutes.product("mf-4501")]) {
      const headers = (await page.request.get(path)).headers();
      const policy = headers["content-security-policy"] ?? "";
      expect(policy, path).toContain("default-src 'self'");
      expect(directive(headers, "frame-src"), path).toBeUndefined();
      expect(directive(headers, "connect-src"), path).toBe(`'self' ${storage}`);
      expect(directive(headers, "media-src"), path).toBe(`'self' ${storage}`);
      expect(directive(headers, "img-src"), path).toBe("'self' data: blob:");
      expect(policy, path).not.toMatch(/youtube|vimeo/);
      expect(policy.match(/supabase/g), path).toHaveLength(2);
    }

    const store = (await page.request.get(routes.home())).headers();
    expect(directive(store, "script-src")).toBe("'self' 'unsafe-inline'");
    expect(directive(store, "form-action")).toBe("'self' https://wa.me https://api.whatsapp.com");
    expect(directive(store, "frame-src")).toBe(
      "https://www.youtube-nocookie.com https://player.vimeo.com",
    );
    expect(directive(store, "media-src")).toBe("'self' https://sehqyucqizmfbfkphgpy.supabase.co");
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
    await page.goto(panelRoutes.product("mf-4501"));
    await expect(page).toHaveURL(panelRoutes.signIn());
  });
});

test.describe("cambios desde el panel que ve la tienda", () => {
  test("un cambio rápido de precio se ve en la ficha pública (A7)", async ({ page }) => {
    // Un producto propio de la prueba: los de la demostración los leen las pruebas de la tienda a la vez.
    const name = productName("Impresora de precio");
    const price = perProject(5_123_400, 2_987_600);
    await signIn(page);
    await createProduct(page, name, "1000000");
    await page.goto(panelRoutes.home());
    const row = await findRow(page, name);
    await row.getByRole("button", { name: /editar el precio/ }).click();
    await row.getByLabel(/Nuevo precio/).fill(String(price));
    await row.getByRole("button", { name: "Guardar" }).click();
    await expect(row.getByRole("button", { name: /editar el precio/ })).toContainText(
      formatCop(price),
    );

    await page.goto(`${routes.catalog()}?q=${encodeURIComponent(name)}`);
    await page
      .getByRole("list", { name: "Resultados del catálogo" })
      .getByRole("link")
      .first()
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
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
    // La ficha deja de existir. El navegador registra el 404 del propio documento: es lo esperado. Si el
    // armazón sale antes que el "no encontrado", la tienda responde 200 y React puede registrar el error #419
    // (pasa a veces también sin esta rama: ver el informe); lo que se prueba aquí es que la ficha ya no existe.
    expectConsoleError(page, /status of 404|Minified React error #419/);
    await page.goto(productHref);
    await expect(page.getByRole("heading", { name: "No encontramos esta página" })).toBeVisible();
  });

  test("descuento a una categoría con vista previa (A13)", async ({ page }) => {
    // Categorías con un solo producto de la demostración que la otra suite no revisa, una por proyecto.
    const { label, slug } = perProject(
      { label: "Guillotinas", slug: "guillotinas" },
      { label: "Laminadoras", slug: "laminadoras" },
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

  test("un video en archivo se guarda desde el panel, uno de otro sitio se rechaza y la ficha lo reproduce (ADR-0021)", async ({
    page,
  }) => {
    // Un producto propio de la prueba: ninguna otra lo toca y los videos no cambian lo que ven las demás.
    const name = productName("Impresora con video");
    await signIn(page);
    const productHref = await createProduct(page, name, "1200000");

    const videos = page.getByRole("region", { name: "Videos", exact: true });
    const add = videos.getByRole("button", { name: "Agregar a la lista" });
    const save = videos.getByRole("button", { name: "Guardar videos" });
    await expect(videos.getByText("Este producto aún no tiene videos.")).toBeVisible();

    // Un archivo del almacenamiento de la tienda se agrega a la lista y se guarda.
    await videos.getByLabel("Enlace del video").fill(FILE_VIDEO_URL);
    await videos.getByLabel("Título (opcional)").fill("Prueba en archivo");
    await add.click();
    await expect(videos.getByText("Hay cambios sin guardar.")).toBeVisible();
    await expect(videos.getByText("Archivo de video")).toBeVisible();
    await save.click();
    await expect(videos.getByRole("status")).toContainText("Cambios guardados.");
    await page.reload();
    await expect(videos.getByRole("listitem")).toHaveCount(1);
    await expect(videos.getByText(FILE_VIDEO_URL)).toBeVisible();
    await expect(videos.getByText("Prueba en archivo")).toBeVisible();

    // Un sitio que la tienda no admite: el panel ya lo marca y el servidor rechaza guardarlo.
    await videos.getByLabel("Enlace del video").fill(UNSUPPORTED_VIDEO_URL);
    await add.click();
    await expect(videos.getByText("Sitio no admitido")).toBeVisible();
    await save.click();
    await expect(videos.getByRole("alert")).toContainText(
      "El video 2 está en un sitio que la tienda no admite.",
    );
    await expect(videos.getByText("Cambios guardados.")).toHaveCount(0);
    // Nada se guardó: tras recargar sigue solo el primero.
    await page.reload();
    await expect(videos.getByRole("listitem")).toHaveCount(1);
    await expect(videos.getByText(UNSUPPORTED_VIDEO_URL)).toHaveCount(0);

    // La ficha pública: el archivo no se pide hasta pulsar reproducir y se sirve con la etiqueta <video>.
    // La URL se intercepta y responde con un archivo diminuto del repositorio: sin red real.
    const fixture = await readFile(new URL("./fixtures/video-prueba.mp4", import.meta.url));
    let served = 0;
    await page.route(FILE_VIDEO_URL, async (route) => {
      served += 1;
      await route.fulfill({ status: 200, contentType: "video/mp4", body: fixture });
    });
    await page.goto(productHref);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(page.locator("video")).toHaveCount(0);
    await page.waitForLoadState("networkidle");
    expect(served, "antes de pulsar reproducir").toBe(0);

    const thumb = page.getByRole("button", { name: "Ver video 1: Prueba en archivo" });
    await thumb.click();
    await expect(thumb).toHaveAttribute("aria-current", "true");
    const play = page.getByRole("button", { name: "Reproducir video: Prueba en archivo" });
    await expect(play).toBeInViewport({ ratio: 1 });
    await play.click();

    const video = page.locator("video");
    await expect(video).toHaveCount(1);
    await expect(video).toHaveAttribute("src", FILE_VIDEO_URL);
    await expect(video).toHaveAttribute("aria-label", "Prueba en archivo");
    expect(
      await video.evaluate(({ controls, playsInline, preload }: HTMLVideoElement) => ({
        controls,
        playsInline,
        preload,
      })),
    ).toEqual({ controls: true, playsInline: true, preload: "metadata" });
    // La CSP (`media-src`) deja pedir el archivo: llegó a la ruta interceptada.
    await expect.poll(() => served).toBeGreaterThan(0);
    await expect(page.locator("iframe")).toHaveCount(0);

    // Al cambiar de miniatura el reproductor se desmonta.
    await page.getByRole("button", { name: "Ver foto 1" }).click();
    await expect(video).toHaveCount(0);
  });

  test("sin la clave de servicio, subir un video como archivo no está disponible y el enlace sigue funcionando (ADR-0023)", async ({
    page,
  }) => {
    // Estas pruebas corren en memoria y sin SUPABASE_SERVICE_ROLE_KEY (playwright.config.ts): nunca firman
    // ni suben nada a un bucket real. Un producto propio de la prueba, como en la de arriba.
    const name = productName("Impresora sin subida de video");
    await signIn(page);
    await createProduct(page, name, "1300000");

    const videos = page.getByRole("region", { name: "Videos", exact: true });
    const upload = videos.getByRole("group", { name: "Subir un video desde tu dispositivo" });
    await expect(upload).toContainText(
      "La subida de archivos no está disponible en este entorno; pega un enlace.",
    );
    await expect(videos.getByLabel("Elegir un video")).toHaveCount(0);
    await expect(videos.locator('input[type="file"]')).toHaveCount(0);

    // Pegar un enlace funciona igual: se agrega a la lista, se guarda y sigue después de recargar.
    await videos.getByLabel("Enlace del video").fill(YOUTUBE_VIDEO_URL);
    await videos.getByLabel("Título (opcional)").fill("Con enlace");
    await videos.getByRole("button", { name: "Agregar a la lista" }).click();
    await expect(videos.getByText("Hay cambios sin guardar.")).toBeVisible();
    await expect(videos.getByRole("listitem").getByText("YouTube", { exact: true })).toBeVisible();
    await videos.getByRole("button", { name: "Guardar videos" }).click();
    await expect(videos.getByRole("status")).toContainText("Cambios guardados.");
    await page.reload();
    await expect(videos.getByRole("listitem")).toHaveCount(1);
    await expect(videos.getByText("Con enlace")).toBeVisible();
    await expect(upload).toContainText("no está disponible en este entorno");
  });
});

test("el dueño crea un grupo, une un producto y crea otra variante que aparece en la tienda", async ({
  page,
}) => {
  const name = productName("Impresora de variantes");
  const groupName = productName("Familia de impresoras");
  await signIn(page);
  await page.getByRole("link", { name: "Variantes", exact: true }).click();
  const create = page.getByRole("region", { name: "Crear un grupo", exact: true });
  await create.getByLabel("Nombre del grupo").fill(groupName);
  await create.getByLabel("Dimensión 1", { exact: true }).fill("Tamaño");
  await create.getByRole("button", { name: "Crear grupo", exact: true }).click();
  await expect(page.getByRole("region", { name: groupName, exact: true })).toBeVisible();

  const firstHref = await createProduct(page, name, "1400000");
  const editorUrl = page.url();
  const variants = page.getByRole("region", { name: "Variantes", exact: true });
  await variants.getByLabel("Grupo de variantes").selectOption({ label: groupName });
  await variants.getByLabel("Tamaño", { exact: true }).fill("Carta");
  await variants.getByRole("button", { name: "Guardar variantes", exact: true }).click();
  await expect(
    variants.getByRole("status").filter({ hasText: "Cambios guardados." }),
  ).toBeVisible();
  await variants.getByLabel("Nueva variante: Tamaño", { exact: true }).fill("Oficio");
  await variants.getByRole("button", { name: "Crear otra variante", exact: true }).click();
  await expect(page).not.toHaveURL(editorUrl);
  await expect(variants.getByLabel("Tamaño", { exact: true })).toHaveValue("Oficio");
  await expect(variants.getByRole("link", { name: /Carta.*Ref\./ })).toBeVisible();
  const secondHref = await page
    .getByRole("link", { name: /Ver en la tienda/ })
    .getAttribute("href");
  expect(secondHref).not.toBe(firstHref);
  await page.goto(secondHref ?? "");
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  expect((await productJsonLd(page)).offers.price).toBe(1400000);
  const selector = page.getByRole("navigation", { name: "Tamaño: Oficio" });
  await expect(selector.getByRole("link", { name: "Oficio", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await selector.getByRole("link", { name: "Carta", exact: true }).click();
  await expect(page).toHaveURL(firstHref);
  await page.goto(`${routes.catalog()}?q=${encodeURIComponent(name)}`);
  const cards = page.getByRole("list", { name: "Resultados del catálogo" }).getByRole("article");
  await expect(cards).toHaveCount(1);
  await expect(cards.getByText("Más opciones", { exact: true })).toBeVisible();
});
