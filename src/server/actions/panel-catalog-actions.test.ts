import { beforeEach, describe, expect, it, vi } from "vitest";

import { A_TOKEN } from "@/modules/identity/testing/admin-authenticator-stub";

const writes = {
  changeProduct: vi.fn(),
  createProduct: vi.fn(),
  applyBulkDiscount: vi.fn(),
  removeBulkPromotion: vi.fn(),
  uploadPhoto: vi.fn(),
  requestVideoUpload: vi.fn(),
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

const {
  bulkDiscountAction,
  changeProductAction,
  createProductAction,
  requestVideoUploadAction,
  uploadPhotoAction,
} = await import("./panel-catalog-actions");

const form = (fields: Record<string, string | Blob>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};
const SIGN_IN = "REDIRECT:/trastienda-k7m2q9/ingreso";
const UNREADABLE = { code: "admin_form.unreadable" };
const UNAUTHORIZED = { ok: false, error: { code: "catalog_write.unauthorized" } };
const idleChange = { status: "idle" as const, error: null };
const idleNew = { status: "idle" as const, error: null };
const idleBulk = { status: "idle" as const, operation: null, result: null, error: null };
const priceChange = form({ productId: "tn-401", change: "price", price: "$ 250.000" });
const newProduct = () =>
  form({ name: "Tóner", price: "250000", categoryId: "suministros", imageSrc: "/fotos/x" });
const categoryDiscount = () =>
  form({
    operation: "apply",
    target: "category",
    categoryId: "gran-formato",
    discountKind: "percentage",
    discountValue: "15",
    endsOn: "2026-10-31",
  });
const clip = { fileName: "recorrido.mp4", mimeType: "video/mp4", sizeBytes: 12_000_000 };
const infraError = () => Object.assign(new Error("Connection terminated"), { code: "57P01" });

beforeEach(() => {
  requireAdminForAction.mockResolvedValue({ admin: {}, token: A_TOKEN });
  for (const write of Object.values(writes)) write.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("acciones del panel: sesión y caché (ADR-0020, ADR-0006)", () => {
  it("sin sesión ninguna acción lee el formulario ni escribe", async () => {
    requireAdminForAction.mockRejectedValue(new Error(SIGN_IN));
    await expect(changeProductAction(idleChange, priceChange)).rejects.toThrow(SIGN_IN);
    await expect(createProductAction(idleNew, newProduct())).rejects.toThrow(SIGN_IN);
    await expect(bulkDiscountAction(idleBulk, categoryDiscount())).rejects.toThrow(SIGN_IN);
    await expect(uploadPhotoAction(form({ photo: new Blob(["x"]) }))).rejects.toThrow(SIGN_IN);
    await expect(requestVideoUploadAction(clip)).rejects.toThrow(SIGN_IN);
    expect(panel).not.toHaveBeenCalled();
  });

  it("si la base no responde al validar la sesión, el formulario recibe el aviso genérico", async () => {
    requireAdminForAction.mockResolvedValue("failed");
    expect(await changeProductAction(idleChange, priceChange)).toEqual({
      status: "failed",
      error: null,
    });
    expect(await createProductAction(idleNew, newProduct())).toEqual({
      status: "failed",
      error: null,
    });
    expect(await bulkDiscountAction(idleBulk, categoryDiscount())).toEqual({
      status: "failed",
      operation: null,
      result: null,
      error: null,
    });
    expect(await uploadPhotoAction(form({ photo: new Blob(["x"]) }))).toEqual({ status: "failed" });
    expect(await requestVideoUploadAction(clip)).toEqual({ status: "failed" });
    expect(panel).not.toHaveBeenCalled();
  });

  it("escribe con el token de la sesión y, al guardar, invalida la tienda y repinta el panel", async () => {
    writes.changeProduct.mockResolvedValue({ ok: true, value: { slug: "toner" } });
    expect(await changeProductAction(idleChange, priceChange)).toEqual({
      status: "saved",
      error: null,
    });
    expect(panel).toHaveBeenCalledWith(A_TOKEN);
    expect(writes.changeProduct).toHaveBeenCalledWith("tn-401", {
      kind: "price",
      price: 250_000,
      removePromotion: false,
    });
    expect(updateTag).toHaveBeenCalledWith("catalog");
    expect(refresh).toHaveBeenCalled();
    expect(scheduleIndexNow).toHaveBeenCalledWith(["toner"]);
    expect(updateTag.mock.invocationCallOrder[0]).toBeLessThan(
      scheduleIndexNow.mock.invocationCallOrder[0]!,
    );
  });

  it("si la base rechaza la sesión (venció al guardar), borra la cookie y lleva al ingreso", async () => {
    writes.changeProduct.mockResolvedValue(UNAUTHORIZED);
    await expect(changeProductAction(idleChange, priceChange)).rejects.toThrow(SIGN_IN);
    expect(clearPanelSession).toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
    expect(scheduleIndexNow).not.toHaveBeenCalled();
  });

  it("una falla de la base devuelve el error genérico y registra solo el resumen", async () => {
    writes.changeProduct.mockRejectedValue(infraError());
    expect(await changeProductAction(idleChange, priceChange)).toEqual({
      status: "failed",
      error: null,
    });
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining("guardar el producto"), {
      name: "Error",
      code: "57P01",
      message: "Connection terminated",
    });
    expect(updateTag).not.toHaveBeenCalled();
  });
});

describe("changeProductAction (edición rápida y editor)", () => {
  it("al ocultar incluye la URL que debe retirarse del buscador", async () => {
    writes.changeProduct.mockResolvedValue({
      ok: true,
      value: { slug: "impresora-ocultada", status: "hidden" },
    });
    await changeProductAction(
      idleChange,
      form({ productId: "pr-1", change: "status", status: "hidden" }),
    );
    expect(scheduleIndexNow).toHaveBeenCalledWith(["impresora-ocultada"]);
  });

  it("un formulario alterado se rechaza sin escribir", async () => {
    const state = await changeProductAction(idleChange, form({ productId: "tn-401", change: "x" }));
    expect(state).toEqual({ status: "rejected", error: UNREADABLE });
    expect(panel).not.toHaveBeenCalled();
  });

  it("devuelve el error de negocio con su código para que el formulario lo explique", async () => {
    const error = { code: "promotion.not_a_discount" };
    writes.changeProduct.mockResolvedValue({ ok: false, error });
    expect(await changeProductAction(idleChange, priceChange)).toEqual({
      status: "rejected",
      error,
    });
    expect(updateTag).not.toHaveBeenCalled();
  });
});

describe("changeProductAction: videos del producto", () => {
  const YOUTUBE = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
  const VIMEO = "https://vimeo.com/76979871";
  const videosForm = (rows: readonly (readonly [string, string])[]) => {
    const data = form({ productId: "tn-401", change: "videos" });
    for (const [url, title] of rows) {
      data.append("videoUrl", url);
      data.append("videoTitle", title);
    }
    return data;
  };

  it("guarda los videos recortados y en orden, e invalida la tienda", async () => {
    writes.changeProduct.mockResolvedValue({ ok: true, value: {} });
    const state = await changeProductAction(
      idleChange,
      videosForm([
        [` ${YOUTUBE} `, "  Cambio de tóner "],
        [VIMEO, ""],
      ]),
    );
    expect(state).toEqual({ status: "saved", error: null });
    expect(writes.changeProduct).toHaveBeenCalledWith("tn-401", {
      kind: "videos",
      videos: [
        { url: YOUTUBE, title: "Cambio de tóner" },
        { url: VIMEO, title: "" },
      ],
    });
    expect(updateTag).toHaveBeenCalledWith("catalog");
    expect(refresh).toHaveBeenCalled();
  });

  it("guarda la lista vacía (quitar todos los videos) y admite el máximo de 6", async () => {
    writes.changeProduct.mockResolvedValue({ ok: true, value: {} });
    expect((await changeProductAction(idleChange, videosForm([]))).status).toBe("saved");
    expect(writes.changeProduct).toHaveBeenLastCalledWith("tn-401", { kind: "videos", videos: [] });
    const six = Array.from({ length: 6 }, (_, index): [string, string] => [
      YOUTUBE,
      `Video ${index}`,
    ]);
    expect((await changeProductAction(idleChange, videosForm(six))).status).toBe("saved");
  });

  it.each([
    ["más de 6 videos", () => videosForm(Array.from({ length: 7 }, () => [YOUTUBE, ""] as const))],
    ["un título de más de 120 caracteres", () => videosForm([[YOUTUBE, "t".repeat(121)]])],
    [
      "un enlace de más de 2048 caracteres",
      () => videosForm([[`${YOUTUBE}&x=${"a".repeat(2048)}`, ""]]),
    ],
  ])("rechaza %s como formulario alterado, sin llegar al caso de uso", async (_name, data) => {
    expect(await changeProductAction(idleChange, data())).toEqual({
      status: "rejected",
      error: UNREADABLE,
    });
    expect(writes.changeProduct).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });

  it("el error de un enlace llega con su posición para marcar ese video", async () => {
    const error = { code: "admin_product.invalid_video", index: 1, reason: "host_not_allowed" };
    writes.changeProduct.mockResolvedValue({ ok: false, error });
    expect(
      await changeProductAction(
        idleChange,
        videosForm([
          [YOUTUBE, ""],
          ["https://example.com/demo.mp4", ""],
        ]),
      ),
    ).toEqual({ status: "rejected", error });
    expect(updateTag).not.toHaveBeenCalled();
  });

  it("sin sesión no lee la lista ni escribe", async () => {
    requireAdminForAction.mockRejectedValue(new Error(SIGN_IN));
    await expect(changeProductAction(idleChange, videosForm([[YOUTUBE, ""]]))).rejects.toThrow(
      SIGN_IN,
    );
    expect(panel).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });
});

describe("createProductAction (A2)", () => {
  it("crea el producto y lleva a su editor", async () => {
    writes.createProduct.mockResolvedValue({ ok: true, value: { id: "a b" } });
    await expect(createProductAction(idleNew, newProduct())).rejects.toThrow(
      "REDIRECT:/trastienda-k7m2q9/productos/a%20b",
    );
    expect(writes.createProduct).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Tóner",
        price: 250_000,
        categoryId: "suministros",
        images: [{ src: "/fotos/x", alt: "" }],
        condition: "new",
      }),
    );
    expect(updateTag).toHaveBeenCalledWith("catalog");
    expect(scheduleIndexNow).toHaveBeenCalledWith([]);
  });

  it("rechaza una condición alterada, informa los errores y las fallas", async () => {
    expect(await createProductAction(idleNew, form({ condition: "rota" }))).toEqual({
      status: "rejected",
      error: UNREADABLE,
    });
    const error = { code: "product.invalid", issues: [] };
    writes.createProduct.mockResolvedValueOnce({ ok: false, error });
    expect(await createProductAction(idleNew, newProduct())).toEqual({
      status: "rejected",
      error,
    });
    writes.createProduct.mockRejectedValueOnce(infraError());
    expect(await createProductAction(idleNew, newProduct())).toEqual({
      status: "failed",
      error: null,
    });
    expect(updateTag).not.toHaveBeenCalled();
  });
});

describe("bulkDiscountAction (A13)", () => {
  const result = { changed: 3, skipped: [] };

  it("aplica el descuento a la categoría y guarda", async () => {
    writes.applyBulkDiscount.mockResolvedValue({ ok: true, value: result });
    expect(await bulkDiscountAction(idleBulk, categoryDiscount())).toEqual({
      status: "done",
      operation: "apply",
      result,
      error: null,
    });
    expect(writes.applyBulkDiscount).toHaveBeenCalledWith({
      target: { categoryId: "gran-formato" },
      discount: { kind: "percentage", percent: 15 },
      period: { startsOn: null, endsOn: "2026-10-31" },
    });
    expect(updateTag).toHaveBeenCalledWith("catalog");
    expect(scheduleIndexNow).toHaveBeenCalledWith([]);
  });

  it("quita las ofertas de los elegidos; si no cambió ninguno, no invalida la tienda", async () => {
    const none = { changed: 0, skipped: [{ id: "x", reference: null, name: null }] };
    writes.removeBulkPromotion.mockResolvedValue({ ok: true, value: none });
    const data = form({ operation: "remove", target: "selection" });
    data.append("productIds", "pr-7501");
    data.append("productIds", "pr-6501c");
    expect(await bulkDiscountAction(idleBulk, data)).toMatchObject({
      status: "done",
      operation: "remove",
    });
    expect(writes.removeBulkPromotion).toHaveBeenCalledWith({
      target: { productIds: ["pr-7501", "pr-6501c"] },
    });
    expect(writes.applyBulkDiscount).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
    expect(scheduleIndexNow).not.toHaveBeenCalled();
  });

  it("rechaza un formulario alterado, informa los errores y las fallas", async () => {
    expect(await bulkDiscountAction(idleBulk, form({ operation: "apply" }))).toEqual({
      status: "rejected",
      operation: null,
      result: null,
      error: UNREADABLE,
    });
    const error = { code: "bulk.no_products" };
    writes.applyBulkDiscount.mockResolvedValueOnce({ ok: false, error });
    expect(await bulkDiscountAction(idleBulk, categoryDiscount())).toEqual({
      status: "rejected",
      operation: "apply",
      result: null,
      error,
    });
    writes.applyBulkDiscount.mockRejectedValueOnce(infraError());
    expect(await bulkDiscountAction(idleBulk, categoryDiscount())).toEqual({
      status: "failed",
      operation: "apply",
      result: null,
      error: null,
    });
    writes.applyBulkDiscount.mockResolvedValueOnce(UNAUTHORIZED);
    await expect(bulkDiscountAction(idleBulk, categoryDiscount())).rejects.toThrow(SIGN_IN);
  });
});

describe("uploadPhotoAction (fotos del producto)", () => {
  it("sube la foto con su tipo y devuelve la ruta pública, sin invalidar la tienda", async () => {
    writes.uploadPhoto.mockResolvedValue({ ok: true, value: { src: "/fotos/f-1" } });
    const photo = new Blob([new Uint8Array([1, 2, 3])], { type: "image/webp" });
    expect(await uploadPhotoAction(form({ photo }))).toEqual({
      status: "uploaded",
      src: "/fotos/f-1",
    });
    expect(writes.uploadPhoto).toHaveBeenCalledWith({
      bytes: new Uint8Array([1, 2, 3]),
      contentType: "image/webp",
    });
    expect(updateTag).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
  });

  it("sin archivo, con una foto inválida o con una falla, lo dice", async () => {
    expect(await uploadPhotoAction(form({ photo: "texto" }))).toEqual({
      status: "rejected",
      error: UNREADABLE,
    });
    const photo = new Blob(["x"], { type: "image/gif" });
    const error = { code: "photo.unsupported_type" };
    writes.uploadPhoto.mockResolvedValueOnce({ ok: false, error });
    expect(await uploadPhotoAction(form({ photo }))).toEqual({ status: "rejected", error });
    writes.uploadPhoto.mockRejectedValueOnce(infraError());
    expect(await uploadPhotoAction(form({ photo }))).toEqual({ status: "failed" });
    writes.uploadPhoto.mockResolvedValueOnce(UNAUTHORIZED);
    await expect(uploadPhotoAction(form({ photo }))).rejects.toThrow(SIGN_IN);
    expect(clearPanelSession).toHaveBeenCalled();
  });
});

describe("requestVideoUploadAction (subir un video como archivo, ADR-0023)", () => {
  const ticket = {
    uploadUrl: "https://storage.test/sign/videos/a.mp4?token=t",
    publicUrl: "https://storage.test/public/videos/a.mp4",
  };

  it("pide la subida con la sesión y devuelve solo las dos direcciones, sin tocar el catálogo", async () => {
    writes.requestVideoUpload.mockResolvedValue({
      ok: true,
      value: { ...ticket, claveInterna: "no-debe-salir" },
    });
    expect(await requestVideoUploadAction(clip)).toEqual({ status: "ready", ...ticket });
    expect(panel).toHaveBeenCalledWith(A_TOKEN);
    expect(writes.requestVideoUpload).toHaveBeenCalledWith(clip);
    expect(updateTag).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
  });

  it("solo pasa al caso de uso los tres campos de la solicitud", async () => {
    writes.requestVideoUpload.mockResolvedValue({ ok: true, value: ticket });
    await requestVideoUploadAction({
      ...clip,
      objectName: "../x.mp4",
      bucket: "otro",
    } as typeof clip);
    expect(writes.requestVideoUpload).toHaveBeenCalledWith(clip);
  });

  it.each([
    ["sin datos", undefined],
    ["sin nombre", { ...clip, fileName: "" }],
    ["con un nombre larguísimo", { ...clip, fileName: `${"a".repeat(256)}.mp4` }],
    ["con un tipo que no es texto", { ...clip, mimeType: 5 }],
    ["con un tipo larguísimo", { ...clip, mimeType: "v".repeat(101) }],
    ["con un tamaño decimal", { ...clip, sizeBytes: 1.5 }],
    ["con un tamaño negativo", { ...clip, sizeBytes: -1 }],
    ["con un tamaño que no es número", { ...clip, sizeBytes: "12" }],
    ["con un tamaño infinito", { ...clip, sizeBytes: Number.POSITIVE_INFINITY }],
  ])("una solicitud %s se trata como alterada, sin llegar al caso de uso", async (_name, input) => {
    expect(await requestVideoUploadAction(input as typeof clip)).toEqual({
      status: "rejected",
      error: UNREADABLE,
    });
    expect(writes.requestVideoUpload).not.toHaveBeenCalled();
  });

  it.each([
    ["archivo .mov", { code: "video_upload.quicktime" }],
    ["archivo demasiado grande", { code: "video_upload.too_large", maxBytes: 52_428_800 }],
    ["tipo no admitido", { code: "video_upload.invalid_type" }],
    ["entorno sin clave de servicio", { code: "video_upload.unavailable" }],
  ])("%s: devuelve el código para que la pantalla lo explique", async (_name, error) => {
    writes.requestVideoUpload.mockResolvedValue({ ok: false, error });
    expect(await requestVideoUploadAction(clip)).toEqual({ status: "rejected", error });
    expect(console.error).not.toHaveBeenCalled();
  });

  it("si Storage no firma, la persona ve el aviso genérico y el registro lleva solo la causa breve", async () => {
    writes.requestVideoUpload.mockResolvedValue({
      ok: false,
      error: { code: "video_upload.signing_failed", detail: "storage_http_403" },
    });
    const result = await requestVideoUploadAction(clip);
    expect(result).toEqual({ status: "failed" });
    expect(console.error).toHaveBeenCalledWith("No se pudo firmar la subida de un video", {
      detail: "storage_http_403",
    });
  });

  it("una excepción devuelve el aviso genérico y registra solo el resumen del error", async () => {
    writes.requestVideoUpload.mockRejectedValue(infraError());
    expect(await requestVideoUploadAction(clip)).toEqual({ status: "failed" });
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining("preparar la subida de un video"),
      { name: "Error", code: "57P01", message: "Connection terminated" },
    );
  });
});
