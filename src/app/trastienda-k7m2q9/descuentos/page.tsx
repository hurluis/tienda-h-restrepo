import { BulkDiscountForm } from "@/modules/catalog/presentation/admin";
import { bulkDiscountAction } from "@/server/actions/panel-catalog-actions";
import { listAdminProducts } from "@/server/panel-queries";
import { panelRoutes } from "@/shared/config/panel-routes";

import { PanelPageHeader } from "../_components/panel-page-header";

/** Descuento a una categoría o a varios productos a la vez, con la vista previa de cada precio (A13). */
export default async function BulkDiscountPage() {
  const list = await listAdminProducts();
  return (
    <>
      <PanelPageHeader title="Descuento a varios productos" />
      <BulkDiscountForm
        products={list.items}
        categories={list.categories}
        today={list.today}
        action={bulkDiscountAction}
        listHref={panelRoutes.home()}
      />
    </>
  );
}
