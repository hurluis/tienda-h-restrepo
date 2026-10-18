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
  createWhatsAppChat,
} from "@/modules/ordering/infrastructure";
import { makeRequestQuote } from "@/modules/quotes";
import { createInMemoryQuoteInbox } from "@/modules/quotes/infrastructure";
import { STORE } from "@/shared/config/store";
import { absoluteUrl, routes } from "@/shared/config/routes";
import { serverEnv } from "@/shared/infrastructure/env";
import { systemClock } from "@/shared/infrastructure/system-clock";
import { businessDateOf } from "@/shared/kernel";

/**
 * Raíz de composición: el único lugar que conoce las implementaciones concretas y las conecta
 * con los casos de uso. Cambiar la memoria por la base de datos solo toca este archivo.
 */
function createContainer() {
  const env = serverEnv();
  const clock = systemClock;

  // ponytail: catálogo de ejemplo en memoria; se reemplaza por los repositorios de base de datos (docs/adr/0008).
  const seed = buildSeedCatalog(businessDateOf(clock.now()));
  const catalogDeps = {
    products: createInMemoryProductRepository(seed.products),
    categories: createInMemoryCategoryRepository(seed.categories),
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

  if (env.isProductionDeployment) {
    console.warn(
      "Atención: los pedidos se guardan en memoria del servidor y se pierden al reiniciar. " +
        "Conecta la base de datos antes de recibir pedidos reales (ADR-0008).",
    );
  }

  const orderableProducts = createCatalogOrderableProducts({
    getOrderableProducts: catalog.getOrderableProducts,
    productUrl: (slug) => absoluteUrl(env.NEXT_PUBLIC_SITE_URL, routes.product(slug)),
  });
  const chat = createWhatsAppChat(env.WHATSAPP_BUSINESS_NUMBER);
  const ordering = {
    placeWhatsAppOrder: makePlaceWhatsAppOrder({
      orders: createInMemoryOrderRepository(),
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

  // ponytail: solicitudes de cotización en memoria hasta conectar el correo (roadmap, C9).
  if (env.isProductionDeployment) {
    console.warn(
      "Atención: las solicitudes de cotización se guardan en memoria del servidor. En producción el " +
        "formulario de contacto no se muestra hasta conectar el correo (ADR-0017).",
    );
  }
  const quotes = {
    requestQuote: makeRequestQuote({ inbox: createInMemoryQuoteInbox(), clock }),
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
