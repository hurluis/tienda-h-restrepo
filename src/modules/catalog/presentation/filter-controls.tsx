"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  type ReactNode,
  use,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { CloseIcon, FilterIcon } from "@/shared/ui/icons";

import {
  type CatalogQuery,
  type CatalogSort,
  EMPTY_CATALOG_QUERY,
} from "../application/catalog-query";

import styles from "./catalog-filters.module.css";
import {
  activeFilterCount,
  type CatalogFilter,
  catalogHref,
  hasFilter,
  toggleFilter,
} from "./catalog-href";

interface Draft {
  readonly query: CatalogQuery;
  readonly apply: (next: CatalogQuery) => void;
}

const DraftContext = createContext<Draft | null>(null);

function useDraft(): Draft {
  const draft = use(DraftContext);
  if (draft === null) throw new Error("Los filtros del catálogo van dentro de <CatalogFilters>.");
  return draft;
}

/**
 * Borrador de la consulta que comparten las casillas, la hoja y el orden. Cada cambio parte de lo último
 * que pidió la persona y no de la última respuesta del servidor: con señal lenta, marcar dos casillas
 * seguidas suma las dos en vez de que la segunda navegación desmarque la primera. Cuando llega otra
 * consulta en la URL (respuesta, atrás, un chip), el borrador vuelve a ser esa.
 */
export function CatalogFilters({ query, children }: { query: CatalogQuery; children: ReactNode }) {
  const router = useRouter();
  const href = catalogHref(query);
  const [draft, setDraft] = useState(query);
  const [syncedHref, setSyncedHref] = useState(href);
  if (syncedHref !== href) {
    setSyncedHref(href);
    setDraft(query);
  }
  // Atrás: Next.js vuelve a mostrar la página anterior tal como quedó, con el borrador de la navegación que
  // la ocultó. Al ocultarse se descarta ese borrador y al reaparecer se parte de la consulta de su URL.
  const latestQuery = useRef(query);
  useEffect(() => {
    latestQuery.current = query;
  }, [query]);
  useEffect(() => () => setDraft(latestQuery.current), []);
  const apply = (next: CatalogQuery) => {
    setDraft(next);
    router.push(catalogHref(next), { scroll: false });
  };
  return <DraftContext value={{ query: draft, apply }}>{children}</DraftContext>;
}

/**
 * Casilla de filtro. En el panel lateral cada combinación tiene su URL: marcarla navega a esa URL sin
 * recargar y sin subir la página. Dentro de la hoja de filtros solo edita el borrador de la hoja.
 */
export function FilterOption({
  filter,
  count,
  children,
}: {
  filter: CatalogFilter;
  count: number;
  children: ReactNode;
}) {
  const { query, apply } = useDraft();
  return (
    <label className={styles.option}>
      <input
        type="checkbox"
        checked={hasFilter(query, filter)}
        onChange={() => apply(toggleFilter(query, filter))}
      />
      <span className={styles.optionLabel}>{children}</span>
      <span className={styles.count}>{count}</span>
    </label>
  );
}

/** Ordenar resultados, sin perder los filtros que todavía están en camino. */
export function SortSelect({
  options,
}: {
  options: readonly { readonly value: CatalogSort; readonly label: string }[];
}) {
  const { query, apply } = useDraft();
  return (
    <>
      <label htmlFor="catalog-sort" className="sr-only">
        Ordenar por
      </label>
      <select
        id="catalog-sort"
        className={styles.select}
        value={query.sort}
        onChange={(event) => {
          const option = options.find((item) => item.value === event.target.value);
          if (option !== undefined) apply({ ...query, sort: option.value });
        }}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </>
  );
}

/**
 * Botón "Filtros" del celular y su hoja inferior con los mismos grupos del panel lateral.
 *
 * Las casillas de la hoja editan un borrador propio y no navegan: solo "Ver resultados" lo aplica (una
 * navegación) y cierra. Cerrar de otra forma (X, fondo, Escape) lo descarta; al abrir se parte siempre de
 * los filtros vigentes. El número del botón es el del servidor para esos filtros: con el borrador distinto
 * no hay forma de calcularlo en el navegador (los conteos de cada opción no se pueden combinar), así que
 * el botón dice "Ver resultados" hasta que se aplique.
 */
export function FiltersSheet({ total, children }: { total: number; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { query, apply } = useDraft();
  const [sheetQuery, setSheetQuery] = useState(query);
  const activeCount = activeFilterCount(query);
  const changed = catalogHref(sheetQuery) !== catalogHref(query);
  useLayoutEffect(() => {
    const element = dialog.current;
    // Next.js deja la página anterior oculta (Activity): una hoja abierta ahí bloquearía la nueva.
    return () => element?.close();
  }, []);
  const open = () => {
    setSheetQuery(query);
    dialog.current?.showModal();
  };
  const applyAndClose = () => {
    if (changed) apply(sheetQuery);
    dialog.current?.close();
  };
  return (
    <>
      <button type="button" className={`${styles.chip} ${styles.mobileOnly}`} onClick={open}>
        <FilterIcon />
        Filtros
        {activeCount > 0 && <span className={styles.chipCount}>{activeCount}</span>}
      </button>
      <dialog
        ref={dialog}
        className={styles.sheet}
        aria-labelledby="filters-sheet-title"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className={styles.sheetPanel}>
          <div className={styles.sheetHead}>
            <h2 id="filters-sheet-title">Filtros</h2>
            <button
              type="button"
              className={styles.x}
              onClick={() => dialog.current?.close()}
              aria-label="Cerrar filtros"
            >
              <CloseIcon />
            </button>
          </div>
          <div className={styles.sheetBody}>
            <DraftContext value={{ query: sheetQuery, apply: setSheetQuery }}>
              {children}
            </DraftContext>
          </div>
          <div className={styles.sheetFoot}>
            <button
              type="button"
              className={styles.clearButton}
              onClick={() => setSheetQuery({ ...EMPTY_CATALOG_QUERY, sort: sheetQuery.sort })}
            >
              Limpiar
            </button>
            <button type="button" className={styles.applyButton} onClick={applyAndClose}>
              {changed
                ? "Ver resultados"
                : total === 0
                  ? "Sin resultados"
                  : `Ver ${total} ${total === 1 ? "resultado" : "resultados"}`}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
