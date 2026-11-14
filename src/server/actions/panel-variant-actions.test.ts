import { beforeEach, describe, expect, it, vi } from "vitest";

import { IDLE_VARIANT_STATE } from "@/modules/catalog/presentation/admin/variant-form-state";
import { VARIANT_FIELDS as F } from "@/modules/catalog/presentation/admin/variant-form-data";
import { A_TOKEN } from "@/modules/identity/testing/admin-authenticator-stub";

const writes = {
  saveVariantGroup: vi.fn(),
  deleteVariantGroup: vi.fn(),
  assignProductVariant: vi.fn(),
  duplicateProductVariant: vi.fn(),
};
const panel = vi.fn(() => writes);
const scheduleIndexNow = vi.fn();
vi.mock("../indexnow", () => ({ scheduleIndexNow }));
vi.mock("../container", () => ({ container: () => ({ panel }) }));
const requireAdminForAction = vi.fn();
const clearPanelSession = vi.fn();
vi.mock("../panel-session", () => ({ requireAdminForAction, clearPanelSession }));
const updateTag = vi.fn();
const refresh = vi.fn();
vi.mock("next/cache", () => ({ updateTag, refresh }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
}));
const { variantAction } = await import("./panel-variant-actions");

function form(operation = "save") {
  const data = new FormData();
  data.set(F.operation, operation);
  data.set(F.groupId, "g");
  data.set(F.productId, "p");
  data.set(F.name, "Papel");
  data.set(F.dimension, "Tamaño");
  data.set(F.option(0), "Carta");
  return data;
}

beforeEach(() => {
  requireAdminForAction.mockResolvedValue({ token: A_TOKEN });
  for (const write of Object.values(writes))
    write.mockReset().mockResolvedValue({ ok: true, value: undefined });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("acciones de variantes: sesión, escritura y caché", () => {
  it("sin sesión no lee ni escribe", async () => {
    requireAdminForAction.mockRejectedValue(new Error("REDIRECT:ingreso"));
    await expect(variantAction(IDLE_VARIANT_STATE, form())).rejects.toThrow("REDIRECT:ingreso");
    expect(panel).not.toHaveBeenCalled();
  });
  it("una falla al comprobar la sesión permite reintentar sin escribir", async () => {
    requireAdminForAction.mockResolvedValue("failed");
    expect(await variantAction(IDLE_VARIANT_STATE, form())).toEqual({
      status: "failed",
      error: null,
    });
    expect(panel).not.toHaveBeenCalled();
  });
  it("un formulario alterado no llega al caso de uso", async () => {
    expect(await variantAction(IDLE_VARIANT_STATE, new FormData())).toEqual({
      status: "rejected",
      error: { code: "admin_form.unreadable" },
    });
    expect(panel).not.toHaveBeenCalled();
  });
  it.each([
    ["save", "saveVariantGroup"],
    ["delete", "deleteVariantGroup"],
    ["assign", "assignProductVariant"],
  ] as const)(
    "%s usa el token validado e invalida catálogo solo después de guardar",
    async (operation, method) => {
      expect(await variantAction(IDLE_VARIANT_STATE, form(operation))).toEqual({
        status: "saved",
        error: null,
      });
      expect(panel).toHaveBeenCalledWith(A_TOKEN);
      expect(writes[method]).toHaveBeenCalledOnce();
      expect(updateTag).toHaveBeenCalledWith("catalog");
      expect(refresh).toHaveBeenCalledOnce();
      expect(scheduleIndexNow).toHaveBeenCalledOnce();
    },
  );
  it("crear otra variante abre el editor de la copia después de invalidar la caché", async () => {
    writes.duplicateProductVariant.mockResolvedValue({ ok: true, value: { id: "copy" } });
    await expect(variantAction(IDLE_VARIANT_STATE, form("duplicate"))).rejects.toThrow(
      "REDIRECT:/trastienda-k7m2q9/productos/copy",
    );
    expect(writes.duplicateProductVariant).toHaveBeenCalledWith({
      productId: "p",
      options: { Tamaño: "Carta" },
    });
    expect(updateTag).toHaveBeenCalledWith("catalog");
    expect(scheduleIndexNow).toHaveBeenCalledOnce();
  });
  it("un rechazo de negocio conserva el error y no invalida caché", async () => {
    writes.saveVariantGroup.mockResolvedValue({
      ok: false,
      error: { code: "variant.duplicate_options" },
    });
    expect(await variantAction(IDLE_VARIANT_STATE, form())).toEqual({
      status: "rejected",
      error: { code: "variant.duplicate_options" },
    });
    expect(updateTag).not.toHaveBeenCalled();
    expect(scheduleIndexNow).not.toHaveBeenCalled();
  });
  it("si la sesión vence en la base, limpia cookie y vuelve al ingreso", async () => {
    writes.deleteVariantGroup.mockResolvedValue({
      ok: false,
      error: { code: "catalog_write.unauthorized" },
    });
    await expect(variantAction(IDLE_VARIANT_STATE, form("delete"))).rejects.toThrow(
      "REDIRECT:/trastienda-k7m2q9/ingreso",
    );
    expect(clearPanelSession).toHaveBeenCalledOnce();
    expect(updateTag).not.toHaveBeenCalled();
  });
  it("una falla de escritura devuelve aviso y registra solo resumen", async () => {
    writes.saveVariantGroup.mockRejectedValue(
      Object.assign(new Error("Conexión"), { code: "57P01" }),
    );
    expect(await variantAction(IDLE_VARIANT_STATE, form())).toEqual({
      status: "failed",
      error: null,
    });
    expect(console.error).toHaveBeenCalledWith(expect.any(String), {
      name: "Error",
      code: "57P01",
      message: "Conexión",
    });
    expect(updateTag).not.toHaveBeenCalled();
  });
});
