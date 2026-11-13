import type { VariantOperationError } from "../../application";
import type { AdminFormError } from "./admin-form-state";

export interface VariantState {
  readonly status: "idle" | "saved" | "rejected" | "failed";
  readonly error: VariantOperationError | AdminFormError | null;
}
export const IDLE_VARIANT_STATE: VariantState = { status: "idle", error: null };
export type VariantAction = (state: VariantState, formData: FormData) => Promise<VariantState>;

/** Una traducción exhaustiva: un código de dominio nuevo exige su mensaje en el panel. */
export function variantErrorMessage(error: NonNullable<VariantState["error"]>): string {
  switch (error.code) {
    case "admin_form.unreadable":
      return "No pudimos leer el formulario. Recarga la página e inténtalo de nuevo.";
    case "catalog_write.unauthorized":
      return "La sesión venció. Vuelve a ingresar al panel.";
    case "variant.invalid_group":
      return "Escribe un nombre para el grupo.";
    case "variant.invalid_dimensions":
      return "Usa entre una y tres dimensiones, con nombres distintos y sin dejar nombres vacíos.";
    case "variant.invalid_options":
      return "Completa un valor por dimensión, de hasta 40 caracteres, para cada variante.";
    case "variant.duplicate_options":
      return "Ya hay una variante con esa combinación. Cambia sus valores.";
    case "variant.invalid_position":
      return "El orden de las variantes no es válido.";
    case "variant.group_not_found":
      return "El grupo ya no existe. Recarga la página.";
    case "variant.product_not_found":
      return "No encontramos uno de los productos. Recarga la página.";
    case "variant.already_grouped":
      return "El producto pertenece a otro grupo. Quítalo de ese grupo antes de unirlo aquí.";
    case "variant.invalid_order":
      return "Revisa la lista: cada producto debe aparecer una sola vez.";
  }
}
