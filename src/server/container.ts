import "server-only";

import { randomUUID } from "node:crypto";

import {
  type VariantDependencies,
  makeListVariantGroups,
  makeSaveVariantGroup,
  makeDeleteVariantGroup,
  makeAssignProductVariant,
  makeDuplicateProductVariant,
  type CatalogAdminDependencies,
  makeApplyBulkDiscount,
  makeChangeAdminProduct,
  makeCreateAdminProduct,
  makeFindProductPhoto,
  makeGetAdminCatalogContext,
  makeGetAdminProduct,
  makeGetOrderableProducts,
  makeGetProductDetail,
  makeGetCatalogSeoSnapshot,
  makeGetProductsByIds,
  makeGetStorefront,
  makeListAdminProducts,
  makeListCatalog,
  makeListCategories,
  makeListPublicProductSlugs,
  makeRemoveBulkPromotion,
  makeRequestVideoUpload,
  makeUploadProductPhoto,
  type PhotoDependencies,
} from "@/modules/catalog";
import {
  buildDemoCatalog,
  createInMemoryCatalogStore,
  createPostgresCategoryRepository,
  createPostgresPhotoReader,
  createPostgresPhotoStore,
  createPostgresProductEditor,
  createPostgresProductRepository,
  createSupabaseVideoUploadSigner,
  createPostgresVariantGroupRepository,
  createPostgresVariantGroupEditor,
} from "@/modules/catalog/infrastructure";
import {
  makeFindCurrentAdmin,
  makeSignIn,
  makeSignOut,
  type SessionToken,
} from "@/modules/identity";
import {
  createInMemoryAdminAuthenticator,
  createPostgresAdminAuthenticator,
} from "@/modules/identity/infrastructure";
import {
  makeAddToCart,
  makeChangeCartQuantity,
  makePlaceWhatsAppOrder,
  makeRemoveFromCart,
  makeViewCart,
} from "@/modules/ordering";
import {
  createCatalogOrderableProducts,
  createWhatsAppChat,
} from "@/modules/ordering/infrastructure";
import { makeRequestQuote } from "@/modules/quotes";
import {
  createInMemoryQuoteInbox,
  createPostgresQuoteInbox,
} from "@/modules/quotes/infrastructure";
import { LEGAL_VERSIONS, STORE } from "@/shared/config/store";
import { routes } from "@/shared/config/routes";
import { VIDEO_FILE_URL_PREFIXES, VIDEO_STORAGE_ORIGIN } from "@/shared/config/video-hosts";
import { VIDEO_UPLOAD_BUCKET, VIDEO_UPLOAD_POLICY } from "@/shared/config/video-upload";
import { createDatabase } from "@/shared/infrastructure/database";
import { type ServerEnv, serverEnv } from "@/shared/infrastructure/env";
import { systemClock } from "@/shared/infrastructure/system-clock";
import { businessDateOf, type Clock } from "@/shared/kernel";

/** Lo que escribe el panel con la sesión de una petición. */
interface PanelWriters {
  readonly editor: CatalogAdminDependencies["editor"];
  readonly variantEditor: VariantDependencies["variantEditor"];
  readonly photoStore: PhotoDependencies["photoStore"];
}

/**
 * Adaptadores de persistencia. Con `DATABASE_URL`, PostgreSQL (ADR-0018); sin ella (pruebas y desarrollo
 * sin base de datos), memoria con el catálogo de demostración. En producción la variable es obligatoria.
 */
function createPersistence(env: ServerEnv, clock: Clock) {
  if (env.DATABASE_URL !== null) {
    const sql = createDatabase(env.DATABASE_URL);
    return {
      products: createPostgresProductRepository(sql),
      variantGroups: createPostgresVariantGroupRepository(sql),
      categories: createPostgresCategoryRepository(sql),
      quotes: createPostgresQuoteInbox(sql),
      authenticator: createPostgresAdminAuthenticator(sql),
      photoReader: createPostgresPhotoReader(sql),
      // La base vuelve a validar la sesión en cada escritura: los escritores llevan el token (ADR-0020).
      writersFor: (token: SessionToken): PanelWriters => ({
        editor: createPostgresProductEditor(sql, token),
        variantEditor: createPostgresVariantGroupEditor(sql, token),
        photoStore: createPostgresPhotoStore(sql, token, routes.photo),
      }),
    };
  }
  const demoCatalog = buildDemoCatalog(businessDateOf(clock.now()));
  // Un solo almacén para la tienda y el panel: lo que se guarda en el panel se ve en la tienda.
  const catalog = createInMemoryCatalogStore(
    demoCatalog.products,
    demoCatalog.categories,
    {
      photoSrc: routes.photo,
    },
    demoCatalog.variantGroups,
  );
  const demo = env.panelDemoAccount;
  return {
    products: catalog.products,
    variantGroups: catalog.variantGroups,
    categories: catalog.categories,
    quotes: createInMemoryQuoteInbox(),
    authenticator: createInMemoryAdminAuthenticator({
      accounts: demo === null ? [] : [{ ...demo, name: "Cuenta de demostración", role: "owner" }],
      clock,
    }),
    photoReader: catalog.photos,
    // En memoria la sesión la valida solo `requireAdmin()`: no hay una base que la revise otra vez.
    writersFor: (): PanelWriters => ({
      editor: catalog.editor,
      photoStore: catalog.photos,
      variantEditor: catalog.variantEditor,
    }),
  };
}

type Persistence = ReturnType<typeof createPersistence>;

// Next.js carga este módulo en paquetes distintos (páginas y acciones por un lado, la ruta de fotos por
// otro), cada uno con su copia. Los adaptadores viven en `globalThis`, uno por proceso: sin base de datos,
// el catálogo que edita el panel es el mismo que leen la tienda y la ruta de fotos; con ella, hay un solo
// grupo de conexiones.
const PERSISTENCE = Symbol.for("tienda-h-restrepo.persistence");
const processWide: typeof globalThis & { [PERSISTENCE]?: Persistence } = globalThis;

function sharedPersistence(env: ServerEnv, clock: Clock): Persistence {
  processWide[PERSISTENCE] ??= createPersistence(env, clock);
  return processWide[PERSISTENCE];
}

/**
 * Raíz de composición: el único lugar que conoce las implementaciones concretas y las conecta
 * con los casos de uso.
 */
function createContainer() {
  const env = serverEnv();
  const clock = systemClock;
  const persistence = sharedPersistence(env, clock);
  const catalogDeps = {
    products: persistence.products,
    variantGroups: persistence.variantGroups,
    categories: persistence.categories,
    clock,
  };

  const catalog = {
    listCatalog: makeListCatalog(catalogDeps),
    listCategories: makeListCategories(catalogDeps),
    getStorefront: makeGetStorefront(catalogDeps),
    getProductDetail: makeGetProductDetail(catalogDeps),
    getCatalogSeoSnapshot: makeGetCatalogSeoSnapshot(catalogDeps),
    getOrderableProducts: makeGetOrderableProducts(catalogDeps),
    getProductsByIds: makeGetProductsByIds(catalogDeps),
    listPublicProductSlugs: makeListPublicProductSlugs(catalogDeps),
    findProductPhoto: makeFindProductPhoto({ photoReader: persistence.photoReader }),
    // Lecturas del panel: también los ocultos. Las páginas las piden después de validar la sesión.
    listAdminProducts: makeListAdminProducts(catalogDeps),
    listVariantGroups: makeListVariantGroups(catalogDeps),
    getAdminProduct: makeGetAdminProduct(catalogDeps),
    getAdminCatalogContext: makeGetAdminCatalogContext(catalogDeps),
  };

  // La subida de archivos pide base de datos y clave de servicio. Sin la clave no hay quién firme; sin base de
  // datos (modo demostración en memoria, pruebas) no se firma aunque la clave esté en el entorno: nada de lo
  // que se pruebe con datos de mentira debe caer en el bucket real. El panel sigue aceptando enlaces (ADR-0023).
  const videoUploadSigner =
    env.DATABASE_URL !== null && env.supabaseServiceRoleKey !== null
      ? createSupabaseVideoUploadSigner({
          origin: VIDEO_STORAGE_ORIGIN,
          bucket: VIDEO_UPLOAD_BUCKET,
          serviceRoleKey: env.supabaseServiceRoleKey,
        })
      : null;

  const identity = {
    signIn: makeSignIn({ authenticator: persistence.authenticator }),
    findCurrentAdmin: makeFindCurrentAdmin({ authenticator: persistence.authenticator }),
    signOut: makeSignOut({ authenticator: persistence.authenticator }),
  };

  /** Escrituras del panel ligadas a la sesión de la petición (ADR-0020). */
  const panel = (token: SessionToken) => {
    const { editor, photoStore, variantEditor } = persistence.writersFor(token);
    const deps = {
      ...catalogDeps,
      editor,
      variantEditor,
      newProductId: randomUUID,
      videoFileUrlPrefixes: VIDEO_FILE_URL_PREFIXES,
    };
    return {
      createProduct: makeCreateAdminProduct(deps),
      saveVariantGroup: makeSaveVariantGroup(deps),
      deleteVariantGroup: makeDeleteVariantGroup(deps),
      assignProductVariant: makeAssignProductVariant(deps),
      duplicateProductVariant: makeDuplicateProductVariant(deps),
      changeProduct: makeChangeAdminProduct(deps),
      applyBulkDiscount: makeApplyBulkDiscount(deps),
      removeBulkPromotion: makeRemoveBulkPromotion(deps),
      uploadPhoto: makeUploadProductPhoto({ photoStore }),
      requestVideoUpload: makeRequestVideoUpload({
        signer: videoUploadSigner,
        policy: VIDEO_UPLOAD_POLICY,
        newObjectId: randomUUID,
      }),
    };
  };

  const orderableProducts = createCatalogOrderableProducts({
    getOrderableProducts: catalog.getOrderableProducts,
  });
  const chat = createWhatsAppChat(env.WHATSAPP_BUSINESS_NUMBER);
  const ordering = {
    placeWhatsAppOrder: makePlaceWhatsAppOrder({
      products: orderableProducts,
      chat,
      storeName: STORE.name,
    }),
    addToCart: makeAddToCart({ products: orderableProducts }),
    changeCartQuantity: makeChangeCartQuantity({ products: orderableProducts }),
    removeFromCart: makeRemoveFromCart({ products: orderableProducts }),
    viewCart: makeViewCart({ products: orderableProducts }),
    chatLink: chat.conversationLink,
  };

  // ponytail: las solicitudes quedan en la base de datos; el aviso por correo al negocio está pendiente (C9).
  const quotes = {
    requestQuote: makeRequestQuote({
      inbox: persistence.quotes,
      clock,
      legalVersions: LEGAL_VERSIONS,
    }),
  };

  return {
    catalog,
    identity,
    panel,
    /** Si el panel puede subir videos como archivo: solo con la clave de servicio de Supabase. */
    videoUploadAvailable: videoUploadSigner !== null,
    ordering,
    quotes,
  };
}

export type Container = ReturnType<typeof createContainer>;

/** Escrituras del panel con una sesión (`container().panel(token)`). */
export type PanelWrites = ReturnType<Container["panel"]>;

let instance: Container | undefined;

/** Se crea al primer uso y no al importar, para no leer la hora fuera de un render controlado. */
export function container(): Container {
  instance ??= createContainer();
  return instance;
}
