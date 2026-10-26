"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import type { AdminProductChange } from "@/modules/catalog";
import {
  type AdminFormError,
  type BulkState,
  type NewProductState,
  type PhotoUploadResult,
  type ProductChangeState,
  readBulkRequest,
  readNewProduct,
  readPhotoUpload,
  readProductChange,
} from "@/modules/catalog/presentation/admin";
import type { SessionToken } from "@/modules/identity";
import { panelRoutes } from "@/shared/config/panel-routes";
import type { Result } from "@/shared/kernel";

import { CATALOG_CACHE_TAG } from "../cache-lifetime";
import { container, type PanelWrites } from "../container";
import { errorSummary } from "../error-summary";
import { clearPanelSession, requireAdminForAction } from "../panel-session";
import { videoListSchema } from "../video-list-schema";

/*
 * Server Actions del panel (A1–A13). Cada una valida la sesión por su cuenta, lee el formulario con los
 * lectores de la presentación (todo lo que llega del navegador es texto no confiable) y escribe con el
 * token de la sesión, que la base vuelve a validar (ADR-0020).
 */

const UNREADABLE: AdminFormError = { code: "admin_form.unreadable" };

/**
 * Corre una escritura con la sesión. Si la base la rechaza (venció o se cerró entre la página y el
 * guardado), borra la cookie y lleva al ingreso. Una falla de la base o de la red devuelve `"failed"`: la
 * persona ve un aviso genérico y puede reintentar sin perder lo escrito; el detalle queda en los registros.
 */
async function write<T, E extends { readonly code: string }>(
  token: SessionToken,
  operation: string,
  run: (panel: PanelWrites) => Promise<Result<T, E>>,
): Promise<Result<T, E> | "failed"> {
  let result: Result<T, E>;
  try {
    result = await run(container().panel(token));
  } catch (error) {
    console.error(`No se pudo ${operation} desde el panel`, errorSummary(error));
    return "failed";
  }
  if (!result.ok && result.error.code === "catalog_write.unauthorized") {
    await clearPanelSession();
    redirect(panelRoutes.signIn());
  }
  return result;
}

/**
 * Tras guardar: la tienda deja de servir la copia en caché (ADR-0006: la siguiente visita espera los datos
 * nuevos) y la página del panel se vuelve a pintar con lo que quedó guardado.
 */
function catalogSaved(): void {
  updateTag(CATALOG_CACHE_TAG);
  refresh();
}

/** La lista de videos pasa por zod antes del caso de uso; `null` si no tiene la forma esperada. */
function shapedChange(change: AdminProductChange): AdminProductChange | null {
  if (change.kind !== "videos") return change;
  const videos = videoListSchema.safeParse(change.videos);
  return videos.success ? { kind: "videos", videos: videos.data } : null;
}

/** Un cambio sobre un producto, desde la lista (edición rápida) o desde el editor. */
export async function changeProductAction(
  _state: ProductChangeState,
  formData: FormData,
): Promise<ProductChangeState> {
  const session = await requireAdminForAction();
  if (session === "failed") return { status: "failed", error: null };
  const { token } = session;
  const request = readProductChange(formData);
  const change = request === null ? null : shapedChange(request.change);
  if (request === null || change === null) return { status: "rejected", error: UNREADABLE };
  const result = await write(token, "guardar el producto", (panel) =>
    panel.changeProduct(request.productId, change),
  );
  if (result === "failed") return { status: "failed", error: null };
  if (!result.ok) return { status: "rejected", error: result.error };
  catalogSaved();
  return { status: "saved", error: null };
}

/** Producto nuevo (A2). Si se crea, lleva a su editor para completar el resto. */
export async function createProductAction(
  _state: NewProductState,
  formData: FormData,
): Promise<NewProductState> {
  const session = await requireAdminForAction();
  if (session === "failed") return { status: "failed", error: null };
  const { token } = session;
  const input = readNewProduct(formData);
  if (input === null) return { status: "rejected", error: UNREADABLE };
  const result = await write(token, "crear el producto", (panel) => panel.createProduct(input));
  if (result === "failed") return { status: "failed", error: null };
  if (!result.ok) return { status: "rejected", error: result.error };
  catalogSaved();
  redirect(panelRoutes.product(result.value.id));
}

/** Descuento o quitar ofertas a una categoría o a varios productos a la vez (A13). */
export async function bulkDiscountAction(
  _state: BulkState,
  formData: FormData,
): Promise<BulkState> {
  const session = await requireAdminForAction();
  if (session === "failed") return { status: "failed", operation: null, result: null, error: null };
  const { token } = session;
  const request = readBulkRequest(formData);
  if (request === null) {
    return { status: "rejected", operation: null, result: null, error: UNREADABLE };
  }
  const { operation } = request;
  const result = await write(token, "cambiar las ofertas", (panel) =>
    request.operation === "apply"
      ? panel.applyBulkDiscount(request.input)
      : panel.removeBulkPromotion(request.input),
  );
  if (result === "failed") return { status: "failed", operation, result: null, error: null };
  if (!result.ok) return { status: "rejected", operation, result: null, error: result.error };
  // Si todos se omitieron, no cambió nada que la tienda deba volver a leer.
  if (result.value.changed > 0) catalogSaved();
  return { status: "done", operation, result: result.value, error: null };
}

/**
 * Una foto ya reducida en el navegador. No cambia el catálogo (la tienda la ve cuando se guarda el producto
 * que la usa), así que no invalida la caché ni vuelve a pintar la página: el formulario conserva lo escrito.
 */
export async function uploadPhotoAction(formData: FormData): Promise<PhotoUploadResult> {
  const session = await requireAdminForAction();
  if (session === "failed") return { status: "failed" };
  const { token } = session;
  const photo = await readPhotoUpload(formData);
  if (photo === null) return { status: "rejected", error: UNREADABLE };
  const result = await write(token, "subir la foto", (panel) => panel.uploadPhoto(photo));
  if (result === "failed") return { status: "failed" };
  if (!result.ok) return { status: "rejected", error: result.error };
  return { status: "uploaded", src: result.value.src };
}
