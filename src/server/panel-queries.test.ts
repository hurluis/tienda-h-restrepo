import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const requireAdmin = vi.fn();
vi.mock("./panel-session", () => ({ requireAdmin }));
const listAdminProducts = vi.fn(async () => ({ items: [] }));
const getAdminProduct = vi.fn(async () => null);
const getAdminCatalogContext = vi.fn(async () => ({ categories: [], today: "2026-10-16" }));
const listVariantGroups = vi.fn(async () => []);
let videoUploadAvailable = false;
vi.mock("./container", () => ({
  container: () => ({
    catalog: { listAdminProducts, getAdminProduct, getAdminCatalogContext, listVariantGroups },
    videoUploadAvailable,
  }),
}));

const queries = await import("./panel-queries");

const reads = [
  ["listVariantGroups", () => queries.listVariantGroups(), listVariantGroups],
  ["listAdminProducts", () => queries.listAdminProducts(), listAdminProducts],
  ["getAdminProduct", () => queries.getAdminProduct("tn-401"), getAdminProduct],
  ["getAdminCatalogContext", () => queries.getAdminCatalogContext(), getAdminCatalogContext],
] as const;

describe("lecturas del panel (sesión antes de los datos)", () => {
  // Con llaves: una función devuelta por beforeEach se usa como limpieza y llamaría al doble.
  beforeEach(() => {
    requireAdmin.mockReset();
  });

  it.each(reads)("%s lee después de validar la sesión", async (_name, read, useCase) => {
    requireAdmin.mockResolvedValue({ admin: {}, token: "t" });
    await read();
    expect(requireAdmin).toHaveBeenCalledOnce();
    expect(useCase).toHaveBeenCalledOnce();
  });

  it.each(reads)("%s no lee nada sin sesión", async (_name, read, useCase) => {
    requireAdmin.mockRejectedValue(new Error("REDIRECT:/trastienda-k7m2q9/ingreso"));
    await expect(read()).rejects.toThrow("REDIRECT");
    expect(useCase).not.toHaveBeenCalled();
  });

  it("pide el producto por su id", async () => {
    requireAdmin.mockResolvedValue({ admin: {}, token: "t" });
    await queries.getAdminProduct("pr-7501");
    expect(getAdminProduct).toHaveBeenCalledWith("pr-7501");
  });
});

describe("subida de videos como archivo: ¿está disponible aquí?", () => {
  beforeEach(() => {
    requireAdmin.mockReset();
  });

  it("lo dice el contenedor (hay clave de servicio o no), después de validar la sesión", async () => {
    requireAdmin.mockResolvedValue({ admin: {}, token: "t" });
    videoUploadAvailable = true;
    expect(await queries.videoUploadAvailable()).toBe(true);
    videoUploadAvailable = false;
    expect(await queries.videoUploadAvailable()).toBe(false);
  });

  it("sin sesión no responde", async () => {
    requireAdmin.mockRejectedValue(new Error("REDIRECT:/trastienda-k7m2q9/ingreso"));
    await expect(queries.videoUploadAvailable()).rejects.toThrow("REDIRECT");
  });
});
