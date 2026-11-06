import type {
  AdminProductError,
  BulkChangeError,
  BulkResultDto,
  PhotoUploadError,
  VideoUploadUnavailableError,
} from "../../application";
import type { VideoUploadError, VideoUploadRequest } from "../../domain";

/*
 * Estados de los formularios del panel y la forma de las Server Actions que los componentes reciben por
 * props. Los errores viajan con su `code` (son datos serializables) y el componente los traduce.
 * `failed`: no se pudo guardar por una falla (por ejemplo, la base de datos no respondió); se puede
 * reintentar sin perder lo escrito.
 */

/** El servidor no pudo leer el formulario (llegó incompleto o alterado). */
export type AdminFormError = { readonly code: "admin_form.unreadable" };

/** Respuesta de un cambio sobre un producto, desde la lista o el editor. */
export interface ProductChangeState {
  readonly status: "idle" | "saved" | "rejected" | "failed";
  readonly error: AdminProductError | AdminFormError | null;
}

export const IDLE_PRODUCT_CHANGE_STATE: ProductChangeState = { status: "idle", error: null };

export type ProductChangeAction = (
  state: ProductChangeState,
  formData: FormData,
) => Promise<ProductChangeState>;

/** Crear un producto: si sale bien, la acción redirige al editor del producto nuevo. */
export interface NewProductState {
  readonly status: "idle" | "rejected" | "failed";
  readonly error: AdminProductError | AdminFormError | null;
}

export const IDLE_NEW_PRODUCT_STATE: NewProductState = { status: "idle", error: null };

export type NewProductAction = (
  state: NewProductState,
  formData: FormData,
) => Promise<NewProductState>;

/** Subir una foto ya reducida en el navegador; se llama una vez por foto. */
export type PhotoUploadResult =
  | { readonly status: "uploaded"; readonly src: string }
  | { readonly status: "rejected"; readonly error: PhotoUploadError | AdminFormError }
  | { readonly status: "failed" };

export type PhotoUploadAction = (formData: FormData) => Promise<PhotoUploadResult>;

/**
 * Pedir permiso para subir un video como archivo (ADR-0023). Si se concede, el navegador sube el archivo
 * directo al almacenamiento con `uploadUrl`; el video se verá en `publicUrl`. `failed` no trae causa: el
 * detalle queda en los registros del servidor.
 */
export type VideoUploadRequestResult =
  | { readonly status: "ready"; readonly uploadUrl: string; readonly publicUrl: string }
  | {
      readonly status: "rejected";
      readonly error: VideoUploadError | VideoUploadUnavailableError | AdminFormError;
    }
  | { readonly status: "failed" };

export type VideoUploadRequestAction = (
  request: VideoUploadRequest,
) => Promise<VideoUploadRequestResult>;

/** Descuento o quitar ofertas a varios productos (A13). */
export interface BulkState {
  readonly status: "idle" | "done" | "rejected" | "failed";
  readonly operation: "apply" | "remove" | null;
  readonly result: BulkResultDto | null;
  readonly error: BulkChangeError | AdminFormError | null;
}

export const IDLE_BULK_STATE: BulkState = {
  status: "idle",
  operation: null,
  result: null,
  error: null,
};

export type BulkAction = (state: BulkState, formData: FormData) => Promise<BulkState>;
