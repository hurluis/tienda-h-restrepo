/**
 * Condición física del equipo (requisitos C12 y C15). Los códigos son internos y viajan en las URL
 * (`?condicion=`); lo que ve el cliente son los rótulos.
 *
 * - `new`: sin uso.
 * - `like_new`: "Reacondicionada", usada y restaurada en el taller.
 * - `used`: "Importada de segunda", usada y traída de otro país.
 */
export const PRODUCT_CONDITIONS = ["new", "like_new", "used"] as const;

export type ProductCondition = (typeof PRODUCT_CONDITIONS)[number];

/** Los equipos reacondicionados e importados de segunda suelen ser piezas únicas (requisito C15). */
export const isUniquePieceCondition = (condition: ProductCondition): boolean => condition !== "new";

/** Nombres de las condiciones tal como los dice el negocio y los ve el cliente. */
export const CONDITION_LABELS: Readonly<Record<ProductCondition, string>> = {
  new: "Nuevo",
  like_new: "Reacondicionada",
  used: "Importada de segunda",
};

/** Qué significa cada condición, en palabras del negocio (sección "Compra por condición"). */
export const CONDITION_DESCRIPTIONS: Readonly<Record<ProductCondition, string>> = {
  new: "Producto sin uso.",
  like_new: "Equipo usado que nuestro taller revisó y restauró antes de ponerlo a la venta.",
  used: "Equipo usado traído de otro país. Puede tener señales de uso.",
};
