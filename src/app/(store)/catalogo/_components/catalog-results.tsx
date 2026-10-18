import type { CatalogQuery } from "@/modules/catalog";
import {
  CatalogFilters,
  CatalogSidebar,
  CatalogToolbar,
  parseCatalogLocation,
  ProductGrid,
} from "@/modules/catalog/presentation";
import { listCatalog } from "@/server/catalog-queries";
import { searchChatLink } from "@/server/whatsapp";
import { routes } from "@/shared/config/routes";
import { ButtonLink, buttonClass } from "@/shared/ui/button";
import { WhatsAppIcon } from "@/shared/ui/icons";

import { renderCardAction } from "../../_components/card-action";
import page from "../../_components/page.module.css";
import styles from "../catalog.module.css";

type SearchParams = Record<string, string | string[] | undefined>;

/** Panel de filtros, barra de resultados y productos de una consulta (prototipo aprobado). */
async function CatalogListing({ query }: { query: CatalogQuery }) {
  const result = await listCatalog(query);
  const askHref = result.total === 0 ? await searchChatLink(query.text) : "";
  return (
    <CatalogFilters query={query}>
      <div className={styles.layout}>
        <CatalogSidebar facets={result.facets} />
        <div className={styles.results}>
          <CatalogToolbar query={query} facets={result.facets} total={result.total} />
          {/* El cliente pidió no mostrar la cantidad de productos; los lectores de pantalla sí la oyen. */}
          <h2 className="sr-only" aria-live="polite">
            {result.total === 1 ? "1 resultado" : `${result.total} resultados`}
          </h2>
          {result.total > 0 ? (
            <ProductGrid
              products={result.items}
              label="Resultados del catálogo"
              renderAction={renderCardAction}
              eagerCount={4}
            />
          ) : (
            <div className={page.empty}>
              <h2>No hay productos con esos filtros</h2>
              <p>
                Prueba quitando algún filtro o escríbenos: si no lo tenemos en el catálogo, te
                ayudamos a conseguirlo.
              </p>
              <div className={page.actions}>
                <ButtonLink href={routes.catalog()} variant="outline">
                  Limpiar filtros
                </ButtonLink>
                <a
                  className={buttonClass()}
                  href={askHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppIcon />
                  Preguntar por WhatsApp
                </a>
              </div>
            </div>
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
  return <CatalogListing query={parseCatalogLocation(await searchParams, categorySlug)} />;
}
