import { err, ok, type Result } from "@/shared/kernel";

declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

export type ProductId = Brand<string, "ProductId">;
export type CategoryId = Brand<string, "CategoryId">;
/** Referencia comercial del producto, la que el dueño usa en su inventario: `MF-4501-CN`. */
export type ProductReference = Brand<string, "ProductReference">;
/** Segmento de URL en minúsculas y con guiones: `multifuncional-laser-mf-4501`. */
export type Slug = Brand<string, "Slug">;

export type IdentifierError =
  | { readonly code: "identifier.empty" }
  | { readonly code: "reference.invalid"; readonly value: string }
  | { readonly code: "slug.invalid"; readonly value: string };

const REFERENCE = /^[A-Z0-9][A-Z0-9-]{1,31}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const nonEmpty = <T extends string>(value: string): Result<T, IdentifierError> =>
  value.trim() === "" ? err({ code: "identifier.empty" }) : ok(value.trim() as T);

export const parseProductId = (value: string) => nonEmpty<ProductId>(value);
export const parseCategoryId = (value: string) => nonEmpty<CategoryId>(value);

export function parseProductReference(value: string): Result<ProductReference, IdentifierError> {
  const normalized = value.trim().toUpperCase();
  return REFERENCE.test(normalized)
    ? ok(normalized as ProductReference)
    : err({ code: "reference.invalid", value });
}

export function parseSlug(value: string): Result<Slug, IdentifierError> {
  return SLUG.test(value) ? ok(value as Slug) : err({ code: "slug.invalid", value });
}

/** Convierte un texto en slug: `"Plotter 24\" B/N"` → `"plotter-24-b-n"`. */
export function slugify(text: string): Slug {
  const slug = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const parsed = parseSlug(slug);
  if (!parsed.ok) throw new RangeError(`No se puede generar un slug a partir de "${text}"`);
  return parsed.value;
}
