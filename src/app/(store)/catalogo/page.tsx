import type { Metadata } from "next";
import { Suspense } from "react";

import { routes } from "@/shared/config/routes";

import { Breadcrumbs } from "../_components/breadcrumbs";
import page from "../_components/page.module.css";

import { CatalogResults } from "./_components/catalog-results";
import { CatalogSkeleton } from "./_components/catalog-skeleton";

export const metadata: Metadata = {
  title: "Catálogo de impresoras, guillotinas, laminadoras y papelería",
  description:
    "Impresoras, guillotinas, laminadoras, tóner, equipos de oficina y papelería en Medellín. Filtra por condición, ofertas y financiamiento.",
  alternates: { canonical: routes.catalog() },
};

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
