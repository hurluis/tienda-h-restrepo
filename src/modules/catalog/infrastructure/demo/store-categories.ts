import { unwrap } from "@/shared/kernel";

import { type Category, parseCategoryId, parseSlug } from "../../domain";

/**
 * Las categorías de la tienda, en el orden en que salen en menús y filtros. Es la misma lista que carga
 * `supabase/seed.sql`; una prueba de integración verifica que coinciden. El id es el slug.
 */
const STORE_CATEGORY_NAMES = [
  ["impresoras-y-produccion", "Impresoras y producción"],
  ["guillotinas", "Guillotinas"],
  ["toneres-y-suministros", "Tóneres y suministros"],
  ["laminadoras", "Laminadoras"],
  ["argolladoras-y-perforadoras", "Argolladoras y perforadoras"],
  ["equipos-de-oficina", "Equipos de oficina"],
  ["identificacion", "Identificación"],
  ["papeleria", "Papelería"],
] as const;

export const STORE_CATEGORIES: readonly Category[] = STORE_CATEGORY_NAMES.map(
  ([slug, name], index) => ({
    id: unwrap(parseCategoryId(slug)),
    slug: unwrap(parseSlug(slug)),
    name,
    position: index + 1,
    imageSrc: null,
  }),
);
