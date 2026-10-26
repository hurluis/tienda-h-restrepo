import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { listCategories } from "@/server/catalog-queries";
import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";

import { Breadcrumbs } from "../../_components/breadcrumbs";
import page from "../../_components/page.module.css";
import { CatalogResults } from "../_components/catalog-results";
import { CatalogSkeleton } from "../_components/catalog-skeleton";

/**
 * Página propia de cada categoría (`/catalogo/impresoras`): título, H1 y URL canónica indexables,
 * para búsquedas como "impresoras Medellín" (requisito N2).
 */
export async function generateStaticParams() {
  const categories = await listCategories();
  // Con Cache Components la lista no puede ir vacía; el valor de relleno termina en notFound().
  return categories.length > 0
    ? categories.map((category) => ({ categoria: category.slug }))
    : [{ categoria: "sin-categorias" }];
}

async function findCategory(slug: string) {
  return (await listCategories()).find((category) => category.slug === slug) ?? null;
}

export async function generateMetadata({
  params,
}: PageProps<"/catalogo/[categoria]">): Promise<Metadata> {
  const category = await findCategory((await params).categoria);
  if (category === null) return { title: "Categoría no encontrada", robots: { index: false } };
  return {
    title: `${category.name} en ${STORE.city}`,
    description: `${category.name} en ${STORE.city}, con precios con IVA incluido. Pide por WhatsApp.`,
    alternates: { canonical: routes.category(category.slug) },
    // Una página sin productos no compite en Google con las que sí los tienen (ADR-0021). `follow` deja que
    // se sigan los enlaces; vuelve a indexarse sola cuando la caché del catálogo ve el primer producto.
    ...(category.productCount === 0 && { robots: { index: false, follow: true } }),
  };
}

export default function CategoryPage({ params, searchParams }: PageProps<"/catalogo/[categoria]">) {
  return (
    <main className={`container ${page.page}`}>
      <Suspense fallback={<p className={page.loading}>Cargando productos…</p>}>
        <CategoryContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

/** Solo espera `params`: para las categorías conocidas se resuelve al compilar. */
async function CategoryContent({ params, searchParams }: PageProps<"/catalogo/[categoria]">) {
  const category = await findCategory((await params).categoria);
  if (category === null) notFound();
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Inicio", href: routes.home() },
          { label: "Catálogo", href: routes.catalog() },
          { label: category.name },
        ]}
      />
      <div className={page.head}>
        <h1>
          {category.name} en {STORE.city}
        </h1>
      </div>
      {/* El título y las migas quedan en el HTML prerenderizado (N2); los productos dependen de la URL. */}
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogResults searchParams={searchParams} categorySlug={category.slug} />
      </Suspense>
    </>
  );
}
