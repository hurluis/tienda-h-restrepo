import { CONDITION_LABELS } from "@/modules/catalog/presentation";
import { getCatalogSeoSnapshot } from "@/server/catalog-queries";
import { CATEGORY_COPY } from "@/shared/config/category-copy";

import page from "../../_components/page.module.css";

export async function CategoryIntroduction({ slug, name }: { slug: string; name: string }) {
  const catalog = await getCatalogSeoSnapshot();
  const conditions = [
    ...new Set(
      catalog.products
        .filter((product) => product.category.slug === slug)
        .map((product) => CONDITION_LABELS[product.condition]),
    ),
  ];
  return (
    <p className={page.panelLead}>
      {CATEGORY_COPY[slug] ??
        `${name}: consulta las especificaciones y la disponibilidad en cada ficha.`}
      {conditions.length > 0 &&
        ` Condiciones publicadas: ${conditions.join(", ")}. La ficha indica si está disponible o agotado.`}
    </p>
  );
}
