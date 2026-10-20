import "server-only";

import {
  makeGetOrderableProducts,
  makeGetProductDetail,
  makeGetProductsByIds,
  makeGetStorefront,
  makeListCatalog,
  makeListCategories,
  makeListPublicProductSlugs,
} from "@/modules/catalog";
import {
  buildSeedCatalog,
  createInMemoryCategoryRepository,
  createInMemoryProductRepository,
  createPostgresCategoryRepository,
  createPostgresProductRepository,
} from "@/modules/catalog/infrastructure";
import {
  makeAddToCart,
  makeChangeCartQuantity,
  makePlaceWhatsAppOrder,
  makeRemoveFromCart,
  makeViewCart,
} from "@/modules/ordering";
import {
  createCatalogOrderableProducts,
  createInMemoryOrderRepository,
  createPostgresOrderRepository,
  createWhatsAppChat,
} from "@/modules/ordering/infrastructure";
import { makeRequestQuote } from "@/modules/quotes";
import {
  createInMemoryQuoteInbox,
  createPostgresQuoteInbox,
} from "@/modules/quotes/infrastructure";
import { LEGAL_VERSIONS, STORE } from "@/shared/config/store";
import { absoluteUrl, routes } from "@/shared/config/routes";
import { createDatabase } from "@/shared/infrastructure/database";
import { serverEnv } from "@/shared/infrastructure/env";
import { systemClock } from "@/shared/infrastructure/system-clock";
import { businessDateOf, type CalendarDate } from "@/shared/kernel";

/**
 * Adaptadores de persistencia. Con `DATABASE_URL`, PostgreSQL (ADR-0018); sin ella (pruebas y desarrollo
 * sin base de datos), memoria con el catálogo de ejemplo. En producción la variable es obligatoria.
 */
function createPersistence(databaseUrl: string | null, today: CalendarDate) {
  if (databaseUrl !== null) {
    const sql = createDatabase(databaseUrl);
    return {
      products: createPostgresProductRepository(sql),
      categories: createPostgresCategoryRepository(sql),
      orders: createPostgresOrderRepository(sql),
      quotes: createPostgresQuoteInbox(sql),
    };
  }
  const seed = buildSeedCatalog(today);
  return {
    products: createInMemoryProductRepository(seed.products),
    categories: createInMemoryCategoryRepository(seed.categories),
    orders: createInMemoryOrderRepository(),
    quotes: createInMemoryQuoteInbox(),
  };
}

/**
 * Raíz de composición: el único lugar que conoce las implementaciones concretas y las conecta
 * con los casos de uso.
 */
function createContainer() {
  const env = serverEnv();
  const clock = systemClock;
  const persistence = createPersistence(env.DATABASE_URL, businessDateOf(clock.now()));
  const catalogDeps = {
    products: persistence.products,
    categories: persistence.categories,
    clock,
  };

  const catalog = {
    listCatalog: makeListCatalog(catalogDeps),
    listCategories: makeListCategories(catalogDeps),
    getStorefront: makeGetStorefront(catalogDeps),
    getProductDetail: makeGetProductDetail(catalogDeps),
    getOrderableProducts: makeGetOrderableProducts(catalogDeps),
    getProductsByIds: makeGetProductsByIds(catalogDeps),
    listPublicProductSlugs: makeListPublicProductSlugs(catalogDeps),
  };

  const orderableProducts = createCatalogOrderableProducts({
    getOrderableProducts: catalog.getOrderableProducts,
    productUrl: (slug) => absoluteUrl(env.NEXT_PUBLIC_SITE_URL, routes.product(slug)),
  });
  const chat = createWhatsAppChat(env.WHATSAPP_BUSINESS_NUMBER);
  const ordering = {
    placeWhatsAppOrder: makePlaceWhatsAppOrder({
      orders: persistence.orders,
      products: orderableProducts,
      chat,
      clock,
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

  return { catalog, ordering, quotes };
}

export type Container = ReturnType<typeof createContainer>;

let instance: Container | undefined;

/** Se crea al primer uso y no al importar, para no leer la hora fuera de un render controlado. */
export function container(): Container {
  instance ??= createContainer();
  return instance;
}
