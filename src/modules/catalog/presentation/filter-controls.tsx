"use client";

import { useRouter } from "next/navigation";
import { createContext, type ReactNode, use, useLayoutEffect, useRef, useState } from "react";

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
  const apply = (next: CatalogQuery) => {
    setDraft(next);
    router.push(catalogHref(next), { scroll: false });
  };
  return <DraftContext value={{ query: draft, apply }}>{children}</DraftContext>;
}

/**
 * Casilla de filtro (panel lateral y hoja de filtros). Cada combinación tiene su URL: marcarla
 * navega a esa URL sin recargar y sin subir la página.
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

/*
 * Como en el prototipo, la hoja sigue abierta mientras se eligen filtros. Una casilla puede llevar a
 * otra página del catálogo (una sola categoría tiene su ruta): la hoja de esa página se abre sola.
 * Solo la persona la cierra (X, fondo, Escape o "Ver resultados"); ahí se apaga la marca.
 */
let keepSheetOpen = false;

/** Botón "Filtros" del celular y su hoja inferior con los mismos grupos del panel lateral. */
export function FiltersSheet({ total, children }: { total: number; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { query, apply } = useDraft();
  const activeCount = activeFilterCount(query);
  const close = () => {
    keepSheetOpen = false;
    dialog.current?.close();
  };
  useLayoutEffect(() => {
    const element = dialog.current;
    if (keepSheetOpen) element?.showModal();
    // Next.js deja la página anterior oculta (Activity): una hoja abierta ahí bloquearía la nueva.
    return () => element?.close();
  }, []);
  return (
    <>
      <button
        type="button"
        className={`${styles.chip} ${styles.mobileOnly}`}
        onClick={() => dialog.current?.showModal()}
      >
        <FilterIcon />
        Filtros
        {activeCount > 0 && <span className={styles.chipCount}>{activeCount}</span>}
      </button>
      <dialog
        ref={dialog}
        className={styles.sheet}
        aria-labelledby="filters-sheet-title"
        onClick={(event) => {
          if (event.target === dialog.current) close();
        }}
        onChange={() => {
          keepSheetOpen = true;
        }}
        onCancel={() => {
          keepSheetOpen = false;
        }}
      >
        <div className={styles.sheetPanel}>
          <div className={styles.sheetHead}>
            <h2 id="filters-sheet-title">Filtros</h2>
            <button type="button" className={styles.x} onClick={close} aria-label="Cerrar filtros">
              <CloseIcon />
            </button>
          </div>
          <div className={styles.sheetBody}>{children}</div>
          <div className={styles.sheetFoot}>
            <button
              type="button"
              className={styles.clearButton}
              onClick={() => {
                keepSheetOpen = true;
                apply({ ...EMPTY_CATALOG_QUERY, sort: query.sort });
              }}
            >
              Limpiar
            </button>
            <button type="button" className={styles.applyButton} onClick={close}>
              {total === 0
                ? "Sin resultados"
                : `Ver ${total} ${total === 1 ? "resultado" : "resultados"}`}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
