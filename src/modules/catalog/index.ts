/**
 * API pública del módulo de catálogo.
 * Otros módulos y la capa web solo importan desde aquí, nunca desde carpetas internas.
 */
export * from "./application";
export {
  CONDITION_DESCRIPTIONS,
  CONDITION_LABELS,
  MAX_UNITS_PER_LINE,
  PHOTO_CONTENT_TYPES,
  PHOTO_MAX_BYTES,
  PRODUCT_CONDITIONS,
  PRODUCT_STATUSES,
} from "./domain";
export type {
  DiscountInput,
  FeatureError,
  PhotoError,
  ProductCondition,
  ProductError,
  ProductIssue,
  ProductIssueCode,
  ProductStatus,
  PromotionError,
} from "./domain";
