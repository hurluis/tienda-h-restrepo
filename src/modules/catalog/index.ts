/**
 * API pública del módulo de catálogo.
 * Otros módulos y la capa web solo importan desde aquí, nunca desde carpetas internas.
 */
export * from "./application";
export {
  CONDITION_DESCRIPTIONS,
  CONDITION_LABELS,
  MAX_UNITS_PER_LINE,
  PRODUCT_CONDITIONS,
} from "./domain";
export type { ProductCondition } from "./domain";
