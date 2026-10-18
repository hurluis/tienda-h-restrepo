import type { Route } from "next";
import Link from "next/link";

import { CloseIcon } from "@/shared/ui/icons";

import {
  CATALOG_SORTS,
  type CatalogFacetsDto,
  type CatalogQuery,
  type CatalogSort,
} from "../application";
import { CONDITION_LABELS, PRODUCT_CONDITIONS, type ProductCondition } from "../domain";

import styles from "./catalog-filters.module.css";
import { type CatalogFilter, catalogHref, toggleFilter } from "./catalog-href";
import { ConditionBadge } from "./condition-badge";
import { FilterOption, FiltersSheet, SortSelect } from "./filter-controls";

const SORT_LABELS: Record<CatalogSort, string> = {
  relevance: "Más relevantes",
  price_asc: "Menor precio",
  price_desc: "Mayor precio",
  newest: "Más recientes",
};

const SORT_OPTIONS = CATALOG_SORTS.map((sort) => ({ value: sort, label: SORT_LABELS[sort] }));

const ON_SALE: CatalogFilter = { kind: "onSale" };
const FINANCING: CatalogFilter = { kind: "financing" };
const conditionFilter = (condition: ProductCondition): CatalogFilter => ({
  kind: "condition",
  condition,
});

/** Grupos de casillas (requisitos C4, C13 y C20), con la cantidad de productos de cada opción. */
function FilterGroups({ facets }: { facets: CatalogFacetsDto }) {
  const countOf = (condition: ProductCondition) =>
    facets.conditions.find((item) => item.condition === condition)?.count ?? 0;
  return (
    <>
      <fieldset className={styles.group}>
        <legend>Categoría</legend>
        {facets.categories.map((category) => (
          <FilterOption
            key={category.slug}
            filter={{ kind: "category", slug: category.slug }}
            count={category.productCount}
          >
            {category.name}
          </FilterOption>
        ))}
      </fieldset>
      <fieldset className={styles.group}>
        <legend>Condición</legend>
        {PRODUCT_CONDITIONS.map((condition) => (
          <FilterOption
            key={condition}
            filter={conditionFilter(condition)}
            count={countOf(condition)}
          >
            <ConditionBadge condition={condition} />
          </FilterOption>
        ))}
      </fieldset>
      <fieldset className={styles.group}>
        <legend>Precio y pago</legend>
        <FilterOption filter={ON_SALE} count={facets.onSale}>
          En oferta
        </FilterOption>
        <FilterOption filter={FINANCING} count={facets.financing}>
          Con financiamiento
        </FilterOption>
      </fieldset>
    </>
  );
}

/** Panel lateral de filtros del escritorio (prototipo aprobado). Va dentro de `CatalogFilters`. */
export function CatalogSidebar({ facets }: { facets: CatalogFacetsDto }) {
  return (
    <aside className={styles.sidebar} aria-label="Filtros">
      <FilterGroups facets={facets} />
    </aside>
  );
}

function Chip({ href, pressed, children }: { href: Route; pressed: boolean; children: string }) {
  return (
    <Link href={href} className={styles.chip} aria-current={pressed} scroll={false}>
      {children}
    </Link>
  );
}

/**
 * Barra superior de resultados: "Filtros" (celular), accesos rápidos, búsqueda, orden y filtros
 * activos con "Limpiar todo". Sin conteo de productos ni nota de IVA (correcciones del cliente).
 * Va dentro de `CatalogFilters`; los chips y los filtros activos son enlaces y funcionan sin JavaScript.
 */
export function CatalogToolbar({
  query,
  facets,
  total,
}: {
  query: CatalogQuery;
  facets: CatalogFacetsDto;
  total: number;
}) {
  const clearHref = catalogHref({ sort: query.sort });
  const categoryName = (slug: string) =>
    facets.categories.find((category) => category.slug === slug)?.name ?? slug;
  const toggled = (filter: CatalogFilter) => catalogHref(toggleFilter(query, filter));
  const active: { label: string; href: Route }[] = [
    ...query.categories.map((slug) => ({
      label: categoryName(slug),
      href: toggled({ kind: "category", slug }),
    })),
    ...query.conditions.map((condition) => ({
      label: CONDITION_LABELS[condition],
      href: toggled(conditionFilter(condition)),
    })),
    ...(query.onSale ? [{ label: "En oferta", href: toggled(ON_SALE) }] : []),
    ...(query.financing ? [{ label: "Con financiamiento", href: toggled(FINANCING) }] : []),
    ...(query.text !== ""
      ? [{ label: `"${query.text}"`, href: catalogHref({ ...query, text: "" }) }]
      : []),
  ];
  return (
    <div className={styles.toolbar}>
      <div className={styles.chips}>
        <FiltersSheet total={total}>
          <FilterGroups facets={facets} />
        </FiltersSheet>
        <Chip href={toggled(ON_SALE)} pressed={query.onSale}>
          Ofertas
        </Chip>
        {PRODUCT_CONDITIONS.map((condition) => (
          <Chip
            key={condition}
            href={toggled(conditionFilter(condition))}
            pressed={query.conditions.includes(condition)}
          >
            {CONDITION_LABELS[condition]}
          </Chip>
        ))}
        <Chip href={toggled(FINANCING)} pressed={query.financing}>
          Financiamiento
        </Chip>
      </div>
      <div className={styles.sortbar}>
        <p>
          {query.text !== "" && (
            <>
              Resultados para <strong>&quot;{query.text}&quot;</strong>
            </>
          )}
        </p>
        <SortSelect options={SORT_OPTIONS} />
      </div>
      {active.length > 0 && (
        <ul className={styles.active} aria-label="Filtros activos">
          {active.map((filter) => (
            <li key={filter.label}>
              <span>{filter.label}</span>
              <Link href={filter.href} scroll={false} aria-label={`Quitar filtro ${filter.label}`}>
                <CloseIcon />
              </Link>
            </li>
          ))}
          <li className={styles.clearAll}>
            <Link href={clearHref} scroll={false}>
              Limpiar todo
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}
