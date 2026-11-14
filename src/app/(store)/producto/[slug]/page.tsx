import type { Metadata } from "next";
import { notFound } from "next/navigation";

import type { ProductDetailDto } from "@/modules/catalog";
import { catalogHref, ProductCard, ProductJsonLd } from "@/modules/catalog/presentation";
// Por su archivo: trae la galería, que solo necesita la ficha (ver presentation/index.ts).
import { ProductDetail } from "@/modules/catalog/presentation/product-detail";
import { ProductGroupJsonLd } from "@/modules/catalog/presentation/product-group-json-ld";
import { productMetadata } from "@/modules/catalog/presentation/product-metadata";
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

/**
 * La ficha lee el producto sin `<Suspense>` (ADR-0022). Una ficha que no estaba en la compilación (un
 * producto creado después desde el panel) se genera en su primera visita esperando la consulta; sin esto,
 * Next.js intenta prerenderizarla sin el slug y la petición falla.
 */
export const instant = false;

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
  return productMetadata(product, siteUrl());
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

/**
 * Ficha de producto (sección 2.1). Sin `<Suspense>` alrededor del producto (ADR-0022): las fichas
 * públicas están prerenderizadas, así que la foto (LCP) va en el HTML inicial. Dentro de un límite,
 * React la mandaba aparte y, si el navegador ya había pintado el armazón, la mostraba 300 ms después.
 */
export default async function ProductPage({ params }: PageProps<"/producto/[slug]">) {
  const { slug } = await params;
  const product = await getProductDetail(slug);
  if (product === null) notFound();

  const soldOut = product.status === "sold_out";
  const askHref = soldOut
    ? await availabilityChatLink({ name: product.name, reference: product.reference })
    : "";
  return (
    <main className={`container ${page.page}`}>
      <ProductJsonLd
        product={product}
        url={siteAbsoluteUrl(routes.product(product.slug))}
        siteUrl={siteUrl()}
      />
      {product.variantGroup !== null && (
        <ProductGroupJsonLd group={product.variantGroup} siteUrl={siteUrl()} />
      )}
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
    </main>
  );
}
