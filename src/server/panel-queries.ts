import "server-only";

import type {
  VariantGroupDto,
  AdminCatalogContextDto,
  AdminProductDto,
  AdminProductListDto,
} from "@/modules/catalog";

import { container } from "./container";
import { requireAdmin } from "./panel-session";

/*
 * Lecturas del panel para la capa web. Cada una valida la sesión antes de leer: ninguna página del panel
 * obtiene datos sin una sesión vigente. Sin caché de Next.js a propósito (ADR-0020, punto 6): muestran
 * también los ocultos y lo recién guardado.
 */

/** Toda la lista (A7): la página la filtra en el navegador con la consulta de la URL. */
export async function listAdminProducts(): Promise<AdminProductListDto> {
  await requireAdmin();
  return container().catalog.listAdminProducts();
}

/** El producto para el editor, también si está oculto; `null` si no existe. */
export async function getAdminProduct(id: string): Promise<AdminProductDto | null> {
  await requireAdmin();
  return container().catalog.getAdminProduct(id);
}

/** Categorías y el día de hoy en Colombia para los formularios del panel. */
export async function getAdminCatalogContext(): Promise<AdminCatalogContextDto> {
  await requireAdmin();
  return container().catalog.getAdminCatalogContext();
}

/** Si este entorno puede subir videos como archivo (ADR-0023); si no, el editor solo acepta enlaces. */
export async function videoUploadAvailable(): Promise<boolean> {
  await requireAdmin();
  return container().videoUploadAvailable;
}

/** Grupos completos y sus miembros para el panel, con sesión y sin caché pública. */
export async function listVariantGroups(): Promise<readonly VariantGroupDto[]> {
  await requireAdmin();
  return container().catalog.listVariantGroups();
}
