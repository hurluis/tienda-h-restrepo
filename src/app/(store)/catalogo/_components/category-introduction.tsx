import { CONDITION_LABELS } from "@/modules/catalog/presentation";
import { publishedPriceRange } from "@/modules/catalog/presentation/published-price-range";
import { getCatalogSeoSnapshot } from "@/server/catalog-queries";
import { categoryChatLink } from "@/server/whatsapp";
import { CATEGORY_COPY } from "@/shared/config/category-copy";

import page from "../../_components/page.module.css";

export async function CategoryIntroduction({ slug, name }: { slug: string; name: string }) {
  const [catalog, chatLink] = await Promise.all([getCatalogSeoSnapshot(), categoryChatLink(name)]);
  const products = catalog.products.filter((product) => product.category.slug === slug);
  const conditions = [...new Set(products.map((product) => CONDITION_LABELS[product.condition]))];
  return (
    <p className={page.panelLead}>
      {CATEGORY_COPY[slug] ??
        `${name}: consulta las especificaciones y la disponibilidad en cada ficha.`}
      {products.length > 0 && ` ${publishedPriceRange(products)}`}
      {conditions.length > 0 &&
        ` Condiciones publicadas: ${conditions.join(", ")}. La ficha indica si está disponible o agotado.`}{" "}
      {/* Llamado a la acción después del primer párrafo: quien no ve lo que busca pregunta de una vez. */}
      <a href={chatLink} target="_blank" rel="noopener noreferrer">
        ¿No ves lo que necesitas? Pregúntanos por WhatsApp
      </a>
    </p>
  );
}
