import { beforeEach, describe, expect, it, vi } from "vitest";

const KEY = "IndexNow-test-key-1234";
const SITE = "https://tienda.test";
const env = vi.fn();
const after = vi.fn();
const listPublicProductSlugs = vi.fn();
const listCategories = vi.fn();
vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after }));
vi.mock("@/shared/infrastructure/env", () => ({ serverEnv: env }));
vi.mock("./catalog-queries", () => ({ listPublicProductSlugs, listCategories }));

const { indexNowKeyResponse, scheduleIndexNow, submitIndexNow } = await import("./indexnow");
const fetchMock = vi.fn();

beforeEach(() => {
  env.mockReset().mockReturnValue({ indexNowKey: KEY, NEXT_PUBLIC_SITE_URL: SITE });
  after.mockReset();
  fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  listPublicProductSlugs.mockReset().mockResolvedValue(["impresora", "laminadora"]);
  listCategories.mockReset().mockResolvedValue([{ slug: "impresoras" }, { slug: "vacia" }]);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("clave pública de IndexNow", () => {
  it("la ruta sirve solo la clave como texto UTF-8, sin caché ni indexación", async () => {
    const response = indexNowKeyResponse();
    expect(response.status).toBe(200);
    expect(await response.text()).toBe(KEY);
    expect(response.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
  });

  it("sin clave responde 404 y no revela el entorno", async () => {
    env.mockReturnValue({ indexNowKey: null, DATABASE_URL: "secreto" });
    const response = indexNowKeyResponse();
    expect(response.status).toBe(404);
    expect(await response.text()).toBe("No encontrado");
  });
});

describe("envío IndexNow", () => {
  it("sin clave o sin URLs no hace peticiones", async () => {
    await submitIndexNow({ siteUrl: SITE, key: null, paths: ["/"] });
    await submitIndexNow({ siteUrl: SITE, key: KEY, paths: [] });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([200, 202])("acepta %i y publica URLs absolutas sin duplicados", async (status) => {
    fetchMock.mockResolvedValue(new Response(null, { status }));
    await submitIndexNow({ siteUrl: SITE, key: KEY, paths: ["/", "/catalogo", "/"] });
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, options] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://api.indexnow.org/indexnow");
    expect(options.method).toBe("POST");
    expect(options.headers).toEqual({ "Content-Type": "application/json; charset=utf-8" });
    expect(options.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(options.body)).toEqual({
      host: "tienda.test",
      key: KEY,
      keyLocation: `${SITE}/indexnow-key.txt`,
      urlList: [`${SITE}/`, `${SITE}/catalogo`],
    });
    expect(console.error).not.toHaveBeenCalled();
  });

  it("divide el envío en lotes de hasta 10.000 URLs", async () => {
    const paths = Array.from({ length: 10_001 }, (_, i) => `/producto/p-${i}`);
    await submitIndexNow({ siteUrl: SITE, key: KEY, paths });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body).urlList).toHaveLength(10_000);
    expect(JSON.parse(fetchMock.mock.calls[1]![1].body).urlList).toEqual([
      `${SITE}/producto/p-10000`,
    ]);
  });

  it("registra un rechazo HTTP sin leer ni revelar su cuerpo", async () => {
    fetchMock.mockResolvedValue(new Response(`secreto ${KEY}`, { status: 429 }));
    await expect(
      submitIndexNow({ siteUrl: SITE, key: KEY, paths: ["/"] }),
    ).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalledWith("IndexNow rechazó el aviso", { status: 429 });
  });

  it("absorbe errores de red sin revelar su texto", async () => {
    fetchMock.mockRejectedValue(new Error(`No revelar ${KEY}`));
    await expect(
      submitIndexNow({ siteUrl: SITE, key: KEY, paths: ["/"] }),
    ).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalledWith(
      "No se pudo enviar el aviso a IndexNow (red o tiempo límite)",
    );
  });

  it("aborta la petición con un límite de tres segundos", async () => {
    const controller = new AbortController();
    const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(controller.signal);
    fetchMock.mockImplementation(
      (_url, { signal }: { signal: AbortSignal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener("abort", () => reject(new Error("timeout")), { once: true });
        }),
    );
    const pending = submitIndexNow({ siteUrl: SITE, key: KEY, paths: ["/"] });
    controller.abort();
    await expect(pending).resolves.toBeUndefined();
    expect(timeout).toHaveBeenCalledWith(3_000);
    expect(console.error).toHaveBeenCalledOnce();
  });
});

describe("aviso después de responder al panel", () => {
  it("desactivado no programa trabajo ni consulta el catálogo", () => {
    env.mockReturnValue({ indexNowKey: null });
    scheduleIndexNow();
    expect(after).not.toHaveBeenCalled();
    expect(listPublicProductSlugs).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("solo después de responder lee catálogo y avisa incluso el slug recién ocultado", async () => {
    scheduleIndexNow(["ocultada", "impresora"]);
    expect(after).toHaveBeenCalledOnce();
    expect(listPublicProductSlugs).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
    await after.mock.calls[0]![0]();
    expect(listPublicProductSlugs).toHaveBeenCalledOnce();
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body).urlList).toEqual([
      `${SITE}/`,
      `${SITE}/catalogo`,
      `${SITE}/catalogo/impresoras`,
      `${SITE}/catalogo/vacia`,
      `${SITE}/producto/impresora`,
      `${SITE}/producto/laminadora`,
      `${SITE}/producto/ocultada`,
    ]);
  });

  it("también funciona sin slugs extra para creación, descuentos y grupos", async () => {
    scheduleIndexNow();
    await after.mock.calls[0]![0]();
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("una falla al leer el catálogo se registra sin hacer fallar el trabajo posterior", async () => {
    listPublicProductSlugs.mockRejectedValue(new Error("BD secreta"));
    scheduleIndexNow();
    await expect(after.mock.calls[0]![0]()).resolves.toBeUndefined();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith("No se pudieron preparar las URL para IndexNow");
  });

  it("una falla al programar el aviso tampoco hace fallar el guardado", () => {
    after.mockImplementation(() => {
      throw new Error("sin contexto");
    });
    expect(() => scheduleIndexNow()).not.toThrow();
    expect(console.error).toHaveBeenCalledWith("No se pudo programar el aviso a IndexNow");
  });
});
