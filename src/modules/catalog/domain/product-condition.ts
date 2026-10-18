/**
 * Condición física del equipo (requisitos C12 y C15).
 *
 * - `new`: nuevo en caja.
 * - `like_new`: "Como nuevo", reacondicionado.
 * - `used`: "Segunda mano".
 */
export const PRODUCT_CONDITIONS = ["new", "like_new", "used"] as const;

export type ProductCondition = (typeof PRODUCT_CONDITIONS)[number];

/** Los equipos como nuevos y de segunda mano suelen ser piezas únicas (requisito C15). */
export const isUniquePieceCondition = (condition: ProductCondition): boolean => condition !== "new";

/** Nombres de las condiciones tal como los dice el negocio y los ve el cliente. */
export const CONDITION_LABELS: Readonly<Record<ProductCondition, string>> = {
  new: "Nuevo",
  like_new: "Como nuevo",
  used: "Segunda mano",
};

/** Qué significa cada condición, en palabras del negocio (sección "Compra por condición"). */
export const CONDITION_DESCRIPTIONS: Readonly<Record<ProductCondition, string>> = {
  new: "Equipo nuevo en caja, con garantía de fábrica.",
  like_new: "Reacondicionado en nuestro taller: piezas de desgaste cambiadas, probado y limpio.",
  used: "Usado y revisado. Funciona correctamente; puede tener detalles estéticos.",
};
