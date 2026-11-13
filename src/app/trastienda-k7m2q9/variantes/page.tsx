import { VariantGroupManager } from "@/modules/catalog/presentation/admin/variant-group-manager";
import { variantAction } from "@/server/actions/panel-variant-actions";
import { listVariantGroups } from "@/server/panel-queries";

export default async function VariantGroupsPage() {
  const groups = await listVariantGroups();
  return <VariantGroupManager groups={groups} action={variantAction} />;
}
