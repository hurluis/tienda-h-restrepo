import type { Route } from "next";

import type { AdminProductListDto, AdminProductQuery } from "../../application";

import type { ProductChangeAction } from "./admin-form-state";
import { AdminProductListView } from "./admin-product-list-view";

/**
 * Lista de productos del panel (A3, A4, A7). Se usa desde la página (Server Component): recibe la lista
 * completa de `listAdminProducts()`, los filtros que traía la URL (`readAdminListQuery`), cómo armar el
 * enlace al editor de cada producto y la Server Action de los cambios rápidos.
 */
export function AdminProductList({
  list,
  initialQuery,
  editHref,
  newProductHref,
  bulkHref,
  changeAction,
}: {
  list: AdminProductListDto;
  initialQuery?: AdminProductQuery;
  editHref: (productId: string) => Route;
  newProductHref: Route;
  bulkHref: Route;
  changeAction: ProductChangeAction;
}) {
  return (
    <AdminProductListView
      items={list.items.map((item) => ({ ...item, editHref: editHref(item.id) }))}
      counts={list.counts}
      onSaleCount={list.onSaleCount}
      categories={list.categories}
      initialQuery={initialQuery}
      newProductHref={newProductHref}
      bulkHref={bulkHref}
      changeAction={changeAction}
    />
  );
}
