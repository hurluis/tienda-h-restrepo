import { type CalendarDate, err, ok, parseCalendarDate, type Result } from "@/shared/kernel";

import {
  type Category,
  parseCategoryId,
  parseProductReference,
  type Product,
  type ProductReference,
  type PromotionPeriod,
} from "../../domain";
import type {
  AdminInputError,
  AdminProductError,
  DateField,
  PromotionPeriodInput,
} from "../admin-input";

/** Lo que comparten los casos de uso del panel: fechas del formulario, categoría y referencia. */

type DateError = Extract<AdminInputError, { readonly code: "admin_product.invalid_date" }>;

export function parseDate(value: string, field: DateField): Result<CalendarDate, DateError> {
  const parsed = parseCalendarDate(value.trim());
  return parsed.ok ? parsed : err({ code: "admin_product.invalid_date", field });
}

/** Una fecha opcional vacía (`""` o `null`) es "sin fecha". */
export function parseOptionalDate(
  value: string | null,
  field: DateField,
): Result<CalendarDate | null, DateError> {
  return value === null || value.trim() === "" ? ok(null) : parseDate(value, field);
}

export function parsePeriod(input: PromotionPeriodInput): Result<PromotionPeriod, DateError> {
  const startsOn = parseOptionalDate(input.startsOn, "startsOn");
  if (!startsOn.ok) return startsOn;
  const endsOn = parseDate(input.endsOn, "endsOn");
  if (!endsOn.ok) return endsOn;
  return ok({ startsOn: startsOn.value, endsOn: endsOn.value });
}

export function findCategory(
  categories: readonly Category[],
  id: string,
): Result<
  Category,
  Extract<AdminInputError, { readonly code: "admin_product.category_not_found" }>
> {
  const parsed = parseCategoryId(id);
  const category = parsed.ok ? categories.find((item) => item.id === parsed.value) : undefined;
  return category === undefined ? err({ code: "admin_product.category_not_found" }) : ok(category);
}

/** Referencia escrita por el dueño: válida y sin repetir la de otro producto (es única en la base). */
export function checkReference(
  value: string,
  products: readonly Product[],
  exceptId?: string,
): Result<ProductReference, AdminProductError> {
  const reference = parseProductReference(value);
  if (!reference.ok) return err({ code: "reference.invalid", value });
  const taken = products.some(
    (product) => product.id !== exceptId && product.reference === reference.value,
  );
  return taken
    ? err({ code: "admin_product.reference_taken", reference: reference.value })
    : reference;
}
