export { buildDemoCatalog } from "./demo/demo-catalog";
export { createInMemoryCatalogStore, type InMemoryCatalogStore } from "./in-memory-catalog-store";
export {
  createInMemoryCategoryRepository,
  createInMemoryProductRepository,
} from "./in-memory-repositories";
export {
  createPostgresPhotoReader,
  createPostgresPhotoStore,
  createPostgresProductEditor,
} from "./postgres-catalog-writes";
export {
  createPostgresCategoryRepository,
  createPostgresProductRepository,
} from "./postgres-repositories";
export {
  createSupabaseVideoUploadSigner,
  type SupabaseStorageConfig,
} from "./supabase-video-upload-signer";

export {
  createPostgresVariantGroupRepository,
  createPostgresVariantGroupEditor,
} from "./postgres-variant-groups";
