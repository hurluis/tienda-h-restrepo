import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import type { ProductDetailDto } from "@/modules/catalog";
import {
  catalogHref,
  ProductCard,
  ProductDetail,
  ProductJsonLd,
} from "@/modules/catalog/presentation";
import { PurchasePanel } from "@/modules/ordering/presentation";
import { addToCartAction } from "@/server/actions/cart-actions";
import { orderProductAction } from "@/server/actions/order-actions";
import { getProductDetail, listPublicProductSlugs } from "@/server/catalog-queries";
import { siteAbsoluteUrl, siteUrl } from "@/server/site";
import { availabilityChatLink } from "@/server/whatsapp";
import { routes } from "@/shared/config/routes";
import { formatCop } from "@/shared/kernel";
import { buttonClass } from "@/shared/ui/button";
import { WhatsAppIcon } from "@/shared/ui/icons";
import { Rail } from "@/shared/ui/rail";

import { Breadcrumbs } from "../../_components/breadcrumbs";
import { CardAction } from "../../_components/card-action";
import page from "../../_components/page.module.css";

import styles from "./product-page.module.css";
import { ProductSkeleton } from "./product-skeleton";

/** Se prerenderizan todas las fichas públicas; las nuevas se generan en la primera visita (ISR). */
export async function generateStaticParams() {
  const slugs = await listPublicProductSlugs();
  // Con Cache Components la lista no puede ir vacía; el valor de relleno termina en notFound().
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "sin-productos" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductDetail(slug);
  if (product === null) return { title: "Producto no encontrado", robots: { index: false } };
  return {
    title: `${product.name} (${product.reference})`,
    description: `${product.description} Precio en Medellín con IVA incluido. Pide por WhatsApp.`,
    alternates: { canonical: routes.product(product.slug) },
    openGraph: { images: [product.image.src] },
  };
}

/** Ficha de producto (sección 2.1). La parte que depende del slug se transmite dentro de Suspense. */
export default function ProductPage({ params }: PageProps<"/producto/[slug]">) {
  return (
    <main className={`container ${page.page}`}>
      <Suspense fallback={<ProductSkeleton />}>
        <ProductContent params={params} />
      </Suspense>
    </main>
  );
}

/** Precio de la barra fija del celular. */
function BarPrice({ product }: { product: ProductDetailDto }) {
  return (
    <span className={styles.barPrice}>
      <strong>{formatCop(product.price.amount)}</strong>
      {product.price.onSale && (
        <small>
          <s>{formatCop(product.price.regularAmount)}</s> -{product.price.discountPercent} %
        </small>
      )}
    </span>
  );
}

async function ProductContent({ params }: Pick<PageProps<"/producto/[slug]">, "params">) {
  const { slug } = await params;
  const product = await getProductDetail(slug);
  if (product === null) notFound();

  const soldOut = product.status === "sold_out";
  const askHref = soldOut
    ? await availabilityChatLink({
        name: product.name,
        reference: product.reference,
        slug: product.slug,
      })
    : "";
  return (
    <>
      <ProductJsonLd
        product={product}
        url={siteAbsoluteUrl(routes.product(product.slug))}
        siteUrl={siteUrl()}
      />
      <Breadcrumbs
        items={[
          { label: "Inicio", href: routes.home() },
          {
            label: product.category.name,
            href: catalogHref({ categories: [product.category.slug] }),
          },
          { label: product.reference },
        ]}
      />
      <ProductDetail
        product={product}
        action={
          soldOut ? (
            <a
              className={buttonClass({ size: "lg", block: true })}
              href={askHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              Preguntar por WhatsApp
            </a>
          ) : (
            <PurchasePanel
              productId={product.id}
              maxQuantity={product.maxOrderQuantity}
              uniquePiece={product.isUniquePiece}
              orderAction={orderProductAction}
              cartAction={addToCartAction}
              summary={<BarPrice product={product} />}
            />
          )
        }
      />
      {product.related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-title">
          <div className={page.sectionHead}>
            <h2 id="related-title">También te puede interesar</h2>
          </div>
          <Rail label="Productos relacionados">
            {product.related.map((related) => (
              <ProductCard
                key={related.id}
                product={related}
                action={<CardAction product={related} />}
              />
            ))}
          </Rail>
        </section>
      )}
    </>
  );
}
