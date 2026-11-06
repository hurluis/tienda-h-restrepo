/*
 * Panel de administración del catálogo. Las páginas componen estos componentes con los datos de los
 * casos de uso y sus Server Actions; las acciones leen los formularios con `read*` y devuelven los
 * estados de `admin-form-state`.
 */
export {
  adminListSearch,
  type BulkRequest,
  type ProductChangeRequest,
  readAdminListQuery,
  readBulkRequest,
  readNewProduct,
  readPhotoUpload,
  readProductChange,
} from "./admin-form-data";
export {
  type AdminFormError,
  type BulkAction,
  type BulkState,
  IDLE_BULK_STATE,
  IDLE_NEW_PRODUCT_STATE,
  IDLE_PRODUCT_CHANGE_STATE,
  type NewProductAction,
  type NewProductState,
  type PhotoUploadAction,
  type PhotoUploadResult,
  type ProductChangeAction,
  type ProductChangeState,
  type VideoUploadRequestAction,
  type VideoUploadRequestResult,
} from "./admin-form-state";
export {
  adminProductErrorMessage,
  bulkErrorMessage,
  photoUploadErrorMessage,
} from "./admin-messages";
export { AdminProductEditor } from "./admin-product-editor";
export { AdminProductList } from "./admin-product-list";
export { BulkDiscountForm } from "./bulk-discount-form";
export { NewProductForm } from "./new-product-form";
