import type { Metadata } from "next";
import Link from "next/link";

import {
  catalogHref,
  CategoryCircles,
  ConditionGuide,
  FeaturedProduct,
  ProductCard,
  ProductGrid,
} from "@/modules/catalog/presentation";
import { WhatsAppOrderForm } from "@/modules/ordering/presentation";
import { orderProductAction } from "@/server/actions/order-actions";
import { getStorefront } from "@/server/catalog-queries";
import { siteUrl } from "@/server/site";
import { CONDITIONS_ANCHOR } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";
import { Rail } from "@/shared/ui/rail";
import { staticPageMetadata } from "@/shared/seo/metadata";

import { CardAction, renderCardAction } from "./_components/card-action";
import { AboutStore } from "./_components/about-store";
import page from "./_components/page.module.css";
import { VisitStore } from "./_components/visit-store";
import styles from "./home.module.css";

export const metadata: Metadata = staticPageMetadata("home", siteUrl());

/**
 * Inicio del prototipo aprobado (sección 2.1): destacado, ofertas, categorías, los productos de mayor
 * precio ("Algunos de nuestros productos"), condiciones y la tienda física.
 */
export default async function HomePage() {
  const { featured, deals, highestPriced, categories } = await getStorefront();
  return (
    <main>
      {/* El cliente pidió quitar esta franja de texto; el título se conserva para buscadores y lectores de pantalla. */}
      <h1 className="sr-only">
        Impresoras, guillotinas, laminadoras, tóner y papelería en {STORE.city}: nuevos,
        reacondicionados e importados de segunda
      </h1>
      <div className={`container ${styles.sections}`}>
        {featured !== null && (
          <FeaturedProduct
            product={featured}
            action={<WhatsAppOrderForm action={orderProductAction} productId={featured.id} />}
          />
        )}

        {deals.length > 0 && (
          <section aria-labelledby="deals-title">
            <div className={page.sectionHead}>
              <h2 id="deals-title">Ofertas vigentes</h2>
              <Link href={catalogHref({ onSale: true })}>Ver todas</Link>
            </div>
            <Rail label="Ofertas vigentes">
              {deals.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  action={<CardAction product={product} />}
                />
              ))}
            </Rail>
          </section>
        )}

        <section aria-labelledby="categories-title">
          <div className={page.sectionHead}>
            <h2 id="categories-title">Compra por categoría</h2>
          </div>
          <CategoryCircles categories={categories} hasOffers={deals.length > 0} />
        </section>

        {highestPriced.length > 0 && (
          <section aria-labelledby="highest-priced-title">
            <div className={page.sectionHead}>
              <h2 id="highest-priced-title">Algunos de nuestros productos</h2>
              <Link href={catalogHref({ sort: "price_desc" })}>Ver catálogo</Link>
            </div>
            <ProductGrid
              products={highestPriced}
              label="Algunos de nuestros productos"
              columns={5}
              renderAction={renderCardAction}
              // Sin destacado ni ofertas, la grilla entra en el primer pantallazo del celular y su primera
              // foto es el LCP (ADR-0022).
              eagerCount={featured === null && deals.length === 0 ? 2 : 0}
            />
          </section>
        )}

        <section
          id={CONDITIONS_ANCHOR}
          aria-labelledby="conditions-title"
          className={styles.anchor}
        >
          <div className={page.sectionHead}>
            <h2 id="conditions-title">Compra por condición</h2>
          </div>
          <ConditionGuide />
        </section>

        <section aria-labelledby="visit-title" className={page.panel}>
          <VisitStore titleId="visit-title" />
        </section>
        <AboutStore categories={categories} />
      </div>
    </main>
  );
}
