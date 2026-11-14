import type { Metadata } from "next";
import { Suspense } from "react";

import { siteUrl } from "@/server/site";
import { routes } from "@/shared/config/routes";
import { hasSearchParameters, staticPageMetadata } from "@/shared/seo/metadata";

import { Breadcrumbs } from "../_components/breadcrumbs";
import page from "../_components/page.module.css";

import { CatalogResults } from "./_components/catalog-results";
import { CatalogSkeleton } from "./_components/catalog-skeleton";

export async function generateMetadata({
  searchParams,
}: PageProps<"/catalogo">): Promise<Metadata> {
  return staticPageMetadata("catalog", siteUrl(), !hasSearchParameters(await searchParams));
}

/**
 * Catálogo (sección 2.1). El título queda en el HTML prerenderizado; filtros y productos dependen de
 * la URL y se transmiten en la misma respuesta, dentro de Suspense.
 */
export default function CatalogPage({ searchParams }: PageProps<"/catalogo">) {
  return (
    <main className={`container ${page.page}`}>
      <Breadcrumbs items={[{ label: "Inicio", href: routes.home() }, { label: "Catálogo" }]} />
      <div className={page.head}>
        <h1>Catálogo</h1>
      </div>
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
