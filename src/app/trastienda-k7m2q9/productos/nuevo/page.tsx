import { NewProductForm } from "@/modules/catalog/presentation/admin";
import { createProductAction, uploadPhotoAction } from "@/server/actions/panel-catalog-actions";
import { getAdminCatalogContext } from "@/server/panel-queries";
import { panelRoutes } from "@/shared/config/panel-routes";

import { PanelPageHeader } from "../../_components/panel-page-header";

/** Producto nuevo (A2): nombre, precio, categoría y una foto; el resto se completa en el editor. */
export default async function NewProductPage() {
  const { categories } = await getAdminCatalogContext();
  return (
    <>
      <PanelPageHeader title="Nuevo producto" />
      <NewProductForm
        categories={categories}
        action={createProductAction}
        uploadPhotoAction={uploadPhotoAction}
        cancelHref={panelRoutes.home()}
      />
    </>
  );
}
