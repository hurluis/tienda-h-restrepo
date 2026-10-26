import { routes } from "@/shared/config/routes";
import { ButtonLink, buttonClass } from "@/shared/ui/button";
import { WhatsAppIcon } from "@/shared/ui/icons";

import type { CatalogFacetsDto } from "../application";
import type { CatalogQuery } from "../application/catalog-query";

import styles from "./catalog-empty-state.module.css";

/**
 * Por qué no hay resultados. Cada caso dice la verdad y ofrece su salida (ADR-0021):
 * - `category`: una categoría de la tienda sin productos visibles y sin otro filtro.
 * - `offers`: solo el filtro de ofertas, sin ofertas vigentes.
 * - `filters`: cualquier otra combinación que no encontró nada.
 */
export type CatalogEmptyVariant =
  | { readonly kind: "category"; readonly categoryName: string }
  | { readonly kind: "offers" }
  | { readonly kind: "filters" };

const FILTERS: CatalogEmptyVariant = { kind: "filters" };

/**
 * Elige el mensaje de un catálogo sin resultados según los filtros activos (el orden no cuenta). Una
 * categoría que no está en la lista de la tienda (`?categoria=` inventada) cae en `filters`.
 */
export function catalogEmptyVariant(
  query: CatalogQuery,
  facets: Pick<CatalogFacetsDto, "categories">,
): CatalogEmptyVariant {
  if (query.conditions.length > 0 || query.financing || query.text !== "") return FILTERS;
  if (query.onSale) return query.categories.length === 0 ? { kind: "offers" } : FILTERS;
  const [slug] = query.categories;
  const category =
    query.categories.length === 1
      ? facets.categories.find((item) => item.slug === slug)
      : undefined;
  return category === undefined ? FILTERS : { kind: "category", categoryName: category.name };
}

/**
 * Estado vacío del catálogo. `whatsappHref` ya trae el mensaje que corresponde a la variante (lo arma
 * el servidor); aquí solo se dibuja.
 */
export function CatalogEmptyState({
  variant,
  whatsappHref,
}: {
  variant: CatalogEmptyVariant;
  whatsappHref: string;
}) {
  const whatsapp = (label: string) => (
    <a className={buttonClass()} href={whatsappHref} target="_blank" rel="noopener noreferrer">
      <WhatsAppIcon />
      {label}
    </a>
  );
  switch (variant.kind) {
    case "category":
      return (
        <div className={styles.empty}>
          <h2>Pronto tendremos productos en esta categoría</h2>
          <p>Escríbenos por WhatsApp y te ayudamos a conseguirlo.</p>
          <div className={styles.actions}>
            {whatsapp("Escribir por WhatsApp")}
            <ButtonLink href={routes.catalog()} variant="outline">
              Ver todo el catálogo
            </ButtonLink>
          </div>
        </div>
      );
    case "offers":
      return (
        <div className={styles.empty}>
          <h2>Por ahora no hay ofertas vigentes</h2>
          <p>
            Cuando publiquemos una oferta la verás aquí. Mientras tanto, mira el catálogo o
            escríbenos por WhatsApp.
          </p>
          <div className={styles.actions}>
            {whatsapp("Escribir por WhatsApp")}
            <ButtonLink href={routes.catalog()} variant="outline">
              Ver el catálogo
            </ButtonLink>
          </div>
        </div>
      );
    case "filters":
      return (
        <div className={styles.empty}>
          <h2>No hay productos con esos filtros</h2>
          <p>
            Prueba quitando algún filtro o escríbenos: si no lo tenemos en el catálogo, te ayudamos
            a conseguirlo.
          </p>
          <div className={styles.actions}>
            <ButtonLink href={routes.catalog()} variant="outline">
              Limpiar filtros
            </ButtonLink>
            {whatsapp("Preguntar por WhatsApp")}
          </div>
        </div>
      );
  }
}
