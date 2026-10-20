import { parseProductReference, parseSlug, type ProductReference, type Slug } from "./identifiers";

/** Dígitos mínimos del consecutivo de las referencias generadas: `MUL-001`. */
export const REFERENCE_SEQUENCE_DIGITS = 3;

/** Prefijo de las referencias generadas: las tres primeras letras o cifras del slug de la categoría. */
export const referencePrefix = (categorySlug: Slug): string =>
  categorySlug.replace(/-/g, "").slice(0, 3).toUpperCase();

/**
 * Referencia para un producto nuevo que llegó sin ella (A2, ADR-0014 punto 5): prefijo de la categoría y
 * el consecutivo siguiente al más alto de ese prefijo, así nunca repite una que exista.
 */
export function nextProductReference(
  categorySlug: Slug,
  taken: Iterable<ProductReference>,
): ProductReference {
  const prefix = referencePrefix(categorySlug);
  let highest = 0;
  for (const reference of taken) {
    const [head, sequence, ...rest] = reference.split("-");
    if (head === prefix && rest.length === 0 && sequence !== undefined && /^\d+$/.test(sequence)) {
      highest = Math.max(highest, Number(sequence));
    }
  }
  const candidate = `${prefix}-${String(highest + 1).padStart(REFERENCE_SEQUENCE_DIGITS, "0")}`;
  const parsed = parseProductReference(candidate);
  // El slug de una categoría siempre tiene letras o cifras: el prefijo nunca queda vacío.
  if (!parsed.ok) throw new RangeError(`No se puede generar una referencia para "${categorySlug}"`);
  return parsed.value;
}

/**
 * Slug libre a partir de uno base: si ya existe se agrega `-2`, `-3`… (A2). Se calcula solo al crear;
 * editar el nombre no lo cambia, para no romper enlaces ya compartidos (ADR-0015).
 */
export function uniqueSlug(base: Slug, taken: ReadonlySet<string>): Slug {
  if (!taken.has(base)) return base;
  for (let suffix = 2; ; suffix += 1) {
    const candidate = parseSlug(`${base}-${suffix}`);
    if (candidate.ok && !taken.has(candidate.value)) return candidate.value;
  }
}
