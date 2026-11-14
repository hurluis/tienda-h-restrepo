"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { readVariantRequest } from "@/modules/catalog/presentation/admin/variant-form-data";
import type { VariantRequest } from "@/modules/catalog/presentation/admin/variant-form-data";
import type { VariantState } from "@/modules/catalog/presentation/admin/variant-form-state";
import { panelRoutes } from "@/shared/config/panel-routes";

import { CATALOG_CACHE_TAG } from "../cache-lifetime";
import { container, type PanelWrites } from "../container";
import { errorSummary } from "../error-summary";
import { scheduleIndexNow } from "../indexnow";
import { clearPanelSession, requireAdminForAction } from "../panel-session";

function execute(panel: PanelWrites, request: VariantRequest) {
  switch (request.operation) {
    case "save":
      return panel.saveVariantGroup(request.input);
    case "delete":
      return panel.deleteVariantGroup(request.groupId);
    case "assign":
      return panel.assignProductVariant(request.input);
    case "duplicate":
      return panel.duplicateProductVariant(request.input);
  }
}

/** Toda escritura vuelve a comprobar la sesión y publica los cambios en la siguiente lectura. */
export async function variantAction(
  _state: VariantState,
  formData: FormData,
): Promise<VariantState> {
  const session = await requireAdminForAction();
  if (session === "failed") return { status: "failed", error: null };
  const request = readVariantRequest(formData);
  if (request === null) return { status: "rejected", error: { code: "admin_form.unreadable" } };
  let result;
  try {
    result = await execute(container().panel(session.token), request);
  } catch (error) {
    console.error("No se pudieron guardar las variantes desde el panel", errorSummary(error));
    return { status: "failed", error: null };
  }
  if (!result.ok) {
    if (result.error.code === "catalog_write.unauthorized") {
      await clearPanelSession();
      redirect(panelRoutes.signIn());
    }
    return { status: "rejected", error: result.error };
  }
  updateTag(CATALOG_CACHE_TAG);
  scheduleIndexNow();
  refresh();
  if (request.operation === "duplicate" && result.value !== undefined) {
    redirect(panelRoutes.product(result.value.id));
  }
  return { status: "saved", error: null };
}
