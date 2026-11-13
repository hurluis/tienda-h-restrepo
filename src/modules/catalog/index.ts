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
  PRODUCT_MAX_VIDEOS,
  PRODUCT_STATUSES,
  VIDEO_TITLE_MAX_LENGTH,
  VIDEO_URL_MAX_LENGTH,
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
  VideoUploadError,
  VideoUploadPolicy,
  VideoUploadRequest,
} from "./domain";

export type {
  VariantError,
  VariantGroup,
  ProductVariant,
  VariantSelectorDimension,
} from "./domain";
