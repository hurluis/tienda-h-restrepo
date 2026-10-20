"use client";

import type { Route } from "next";
import { useEffect, useState } from "react";

import { Button, ButtonLink } from "@/shared/ui/button";
import { PlusIcon } from "@/shared/ui/icons";

import type { AdminCategoryDto } from "../../application";
// Directo del archivo, no del índice: el navegador solo necesita el filtro, no los casos de uso.
import { type AdminProductQuery, filterAdminProducts } from "../../application/admin-product-query";
import {
  CONDITION_LABELS,
  PRODUCT_CONDITIONS,
  PRODUCT_STATUSES,
  type ProductStatus,
} from "../../domain";

import { adminListSearch } from "./admin-form-data";
import type { ProductChangeAction } from "./admin-form-state";
import { PercentIcon } from "./admin-icons";
import styles from "./admin-product-list.module.css";
import { type AdminListItem, AdminProductRow } from "./admin-product-row";

const STATUS_FILTER_LABELS: Record<ProductStatus, string> = {
  available: "Disponibles",
  sold_out: "Agotados",
  hidden: "Ocultos",
};

const optional = <T extends string>(options: readonly T[], value: string): T | undefined =>
  options.find((option) => option === value);

export interface AdminProductListViewProps {
  readonly items: readonly AdminListItem[];
  readonly counts: Readonly<Record<ProductStatus, number>>;
  readonly onSaleCount: number;
  readonly categories: readonly AdminCategoryDto[];
  readonly initialQuery?: AdminProductQuery;
  readonly newProductHref: Route;
  readonly bulkHref: Route;
  readonly changeAction: ProductChangeAction;
}

/**
 * Lista del panel (A7): resumen por estado, búsqueda por nombre o referencia, filtros y edición rápida
 * en cada fila. Filtra en el navegador mientras se escribe, con la misma regla que el servidor, y guarda
 * los filtros en la URL para que sigan ahí al volver de editar un producto.
 */
export function AdminProductListView({
  items,
  counts,
  onSaleCount,
  categories,
  initialQuery = {},
  newProductHref,
  bulkHref,
  changeAction,
}: AdminProductListViewProps) {
  const [query, setQuery] = useState<AdminProductQuery>(initialQuery);
  const [notice, setNotice] = useState("");
  const shown = filterAdminProducts(items, query);
  const filtered =
    (query.search ?? "") !== "" ||
    query.categoryId !== undefined ||
    query.status !== undefined ||
    query.condition !== undefined;

  useEffect(() => {
    window.history.replaceState(null, "", `${window.location.pathname}${adminListSearch(query)}`);
  }, [query]);

  const kpis = [
    [STATUS_FILTER_LABELS.available, counts.available],
    [STATUS_FILTER_LABELS.sold_out, counts.sold_out],
    [STATUS_FILTER_LABELS.hidden, counts.hidden],
    ["Ofertas vigentes", onSaleCount],
  ] as const;

  return (
    <div className={styles.list}>
      <dl className={styles.kpis}>
        {kpis.map(([label, value]) => (
          <div key={label} className={styles.kpi}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.tools} role="search">
        <div className={styles.search}>
          <label className="sr-only" htmlFor="admin-search">
            Buscar por nombre o referencia
          </label>
          <input
            id="admin-search"
            className={styles.control}
            type="search"
            placeholder="Buscar por nombre o referencia"
            autoComplete="off"
            value={query.search ?? ""}
            onChange={(event) => setQuery({ ...query, search: event.target.value })}
          />
        </div>
        <label className="sr-only" htmlFor="admin-category">
          Filtrar por categoría
        </label>
        <select
          id="admin-category"
          className={styles.control}
          value={query.categoryId ?? ""}
          onChange={(event) => setQuery({ ...query, categoryId: event.target.value || undefined })}
        >
          <option value="">Categoría</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="admin-status">
          Filtrar por estado
        </label>
        <select
          id="admin-status"
          className={styles.control}
          value={query.status ?? ""}
          onChange={(event) =>
            setQuery({ ...query, status: optional(PRODUCT_STATUSES, event.target.value) })
          }
        >
          <option value="">Estado</option>
          {PRODUCT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_FILTER_LABELS[status]}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="admin-condition">
          Filtrar por condición
        </label>
        <select
          id="admin-condition"
          className={styles.control}
          value={query.condition ?? ""}
          onChange={(event) =>
            setQuery({ ...query, condition: optional(PRODUCT_CONDITIONS, event.target.value) })
          }
        >
          <option value="">Condición</option>
          {PRODUCT_CONDITIONS.map((condition) => (
            <option key={condition} value={condition}>
              {CONDITION_LABELS[condition]}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.actions}>
        <ButtonLink href={newProductHref}>
          <PlusIcon />
          Nuevo producto
        </ButtonLink>
        <ButtonLink href={bulkHref} variant="outline">
          <PercentIcon />
          Descuento a varios
        </ButtonLink>
      </div>

      <p className="sr-only" aria-live="polite">
        {filtered ? `${shown.length} de ${items.length} productos` : ""}
      </p>
      {shown.length > 0 ? (
        <ul className={styles.rows}>
          {shown.map((item) => (
            <AdminProductRow
              key={item.id}
              item={item}
              changeAction={changeAction}
              onSaved={setNotice}
            />
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <h2>No hay productos con esos filtros</h2>
          <Button variant="outline" onClick={() => setQuery({})}>
            Limpiar filtros
          </Button>
        </div>
      )}
      <p className="sr-only" role="status">
        {notice}
      </p>
      <p className={styles.note}>
        El precio con oferta se calcula con la fecha de hoy en hora de Colombia y vuelve solo al
        normal cuando la oferta vence.
      </p>
    </div>
  );
}
