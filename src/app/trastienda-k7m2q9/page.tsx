import { AdminProductList, readAdminListQuery } from "@/modules/catalog/presentation/admin";
import { changeProductAction } from "@/server/actions/panel-catalog-actions";
import { listAdminProducts } from "@/server/panel-queries";
import { panelRoutes } from "@/shared/config/panel-routes";

import styles from "./_components/panel.module.css";

/**
 * Lista de productos del panel (A7), con la edición rápida de cada fila. Llega completa: la lista filtra en
 * el navegador y arranca con los filtros que traiga la URL.
 */
export default async function PanelHomePage({ searchParams }: PageProps<"/trastienda-k7m2q9">) {
  const [list, params] = await Promise.all([listAdminProducts(), searchParams]);
  return (
    <>
      <header className={styles.header}>
        <h1>Productos</h1>
      </header>
      <AdminProductList
        list={list}
        initialQuery={readAdminListQuery(params)}
        editHref={panelRoutes.product}
        newProductHref={panelRoutes.newProduct()}
        bulkHref={panelRoutes.bulkDiscount()}
        changeAction={changeProductAction}
      />
    </>
  );
}
