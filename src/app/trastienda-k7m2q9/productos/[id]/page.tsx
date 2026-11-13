import { notFound } from "next/navigation";

import { AdminProductEditor } from "@/modules/catalog/presentation/admin";
import { variantAction } from "@/server/actions/panel-variant-actions";
import {
  changeProductAction,
  requestVideoUploadAction,
  uploadPhotoAction,
} from "@/server/actions/panel-catalog-actions";
import {
  listVariantGroups,
  getAdminCatalogContext,
  getAdminProduct,
  videoUploadAvailable,
} from "@/server/panel-queries";
import { panelRoutes } from "@/shared/config/panel-routes";

/** Editor de un producto (A1, A3, A4, A6, A9–A12), también si está oculto. */
export default async function EditProductPage({
  params,
}: PageProps<"/trastienda-k7m2q9/productos/[id]">) {
  const { id } = await params;
  const [product, context, canUploadVideos, groups] = await Promise.all([
    getAdminProduct(id),
    getAdminCatalogContext(),
    videoUploadAvailable(),
    listVariantGroups(),
  ]);
  if (product === null) notFound();
  return (
    <AdminProductEditor
      product={product}
      variantGroups={groups}
      variantAction={variantAction}
      categories={context.categories}
      today={context.today}
      changeAction={changeProductAction}
      uploadPhotoAction={uploadPhotoAction}
      requestVideoUploadAction={requestVideoUploadAction}
      videoUploadAvailable={canUploadVideos}
      listHref={panelRoutes.home()}
    />
  );
}
