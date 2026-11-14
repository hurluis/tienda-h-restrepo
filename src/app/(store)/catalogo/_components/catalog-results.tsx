import type { CatalogQuery } from "@/modules/catalog";
import {
  CatalogEmptyState,
  catalogEmptyVariant,
  type CatalogEmptyVariant,
  parseCatalogLocation,
  ProductGrid,
} from "@/modules/catalog/presentation";
// Por su archivo: llevan código de cliente que solo necesita el catálogo (ver presentation/index.ts).
import { CatalogSidebar, CatalogToolbar } from "@/modules/catalog/presentation/catalog-filters";
import { CatalogFilters } from "@/modules/catalog/presentation/filter-controls";
import { listCatalog } from "@/server/catalog-queries";
import { CollectionJsonLd } from "@/modules/catalog/presentation/collection-json-ld";
import { siteAbsoluteUrl, siteUrl } from "@/server/site";
import { routes } from "@/shared/config/routes";
import { categoryChatLink, offersChatLink, searchChatLink } from "@/server/whatsapp";

import { renderCardAction } from "../../_components/card-action";
import styles from "../catalog.module.css";

type SearchParams = Record<string, string | string[] | undefined>;

/** Cada vacío escribe a WhatsApp con el mensaje que le corresponde. */
function emptyChatLink(empty: CatalogEmptyVariant, query: CatalogQuery): Promise<string> {
  switch (empty.kind) {
    case "category":
      return categoryChatLink(empty.categoryName);
    case "offers":
      return offersChatLink();
    case "filters":
      return searchChatLink(query.text);
  }
}

/** Panel de filtros, barra de resultados y productos de una consulta (prototipo aprobado). */
async function CatalogListing({
  query,
  categorySlug,
}: {
  query: CatalogQuery;
  categorySlug?: string;
}) {
  const result = await listCatalog(query);
  const empty = result.total === 0 ? catalogEmptyVariant(query, result.facets) : null;
  const category = result.facets.categories.find((item) => item.slug === categorySlug);
  return (
    <CatalogFilters query={query}>
      <CollectionJsonLd
        name={category?.name ?? "Catálogo"}
        url={siteAbsoluteUrl(
          categorySlug === undefined ? routes.catalog() : routes.category(categorySlug),
        )}
        siteUrl={siteUrl()}
        products={result.items}
      />
      <div className={styles.layout}>
        <CatalogSidebar facets={result.facets} />
        <div className={styles.results}>
          <CatalogToolbar query={query} facets={result.facets} total={result.total} />
          {/* El cliente pidió no mostrar la cantidad de productos; los lectores de pantalla sí la oyen. */}
          <h2 className="sr-only" aria-live="polite">
            {result.total === 1 ? "1 resultado" : `${result.total} resultados`}
          </h2>
          {empty === null ? (
            <ProductGrid
              products={result.items}
              label="Resultados del catálogo"
              renderAction={renderCardAction}
              eagerCount={4}
            />
          ) : (
            <CatalogEmptyState variant={empty} whatsappHref={await emptyChatLink(empty, query)} />
          )}
        </div>
      </div>
    </CatalogFilters>
  );
}

/** Lee la URL, así que siempre va dentro de un `<Suspense>` (con `CatalogSkeleton` como respaldo). */
export async function CatalogResults({
  searchParams,
  categorySlug,
}: {
  searchParams: Promise<SearchParams>;
  categorySlug?: string;
}) {
  return (
    <CatalogListing
      query={parseCatalogLocation(await searchParams, categorySlug)}
      categorySlug={categorySlug}
    />
  );
}
