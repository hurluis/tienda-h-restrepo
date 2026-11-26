import { CONDITION_DESCRIPTIONS } from "@/modules/catalog/presentation";
import { CollectionJsonLd } from "@/modules/catalog/presentation/collection-json-ld";
import { publishedPriceRange } from "@/modules/catalog/presentation/published-price-range";
import { getCatalogSeoSnapshot } from "@/server/catalog-queries";
import { siteAbsoluteUrl, siteUrl } from "@/server/site";
import { contactChatLink } from "@/server/whatsapp";
import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";
import { pageMetadata } from "@/shared/seo/metadata";
import { ButtonLink, buttonClass } from "@/shared/ui/button";
import { WhatsAppIcon } from "@/shared/ui/icons";

import { Breadcrumbs } from "../_components/breadcrumbs";
import page from "../_components/page.module.css";
import { CatalogProducts } from "../catalogo/_components/catalog-products";

const TITLE = "Equipos reacondicionados y de segunda en Medellín";
const HEADING = "Equipos reacondicionados e importados de segunda en Medellín";

async function publishedEquipment() {
  const catalog = await getCatalogSeoSnapshot();
  return catalog.products.filter((product) => product.condition !== "new");
}

export async function generateMetadata() {
  const products = await publishedEquipment();
  return pageMetadata({
    siteUrl: siteUrl(),
    path: routes.refurbishedEquipment(),
    title: TITLE,
    description:
      "Compara equipos reacondicionados e importados de segunda en Medellín: precios con IVA, condición y disponibilidad. Pide por WhatsApp o visita la tienda.",
    image: routes.socialImage(),
    index: products.length > 0,
  });
}

export default async function RefurbishedEquipmentPage() {
  const [products, whatsappHref] = await Promise.all([publishedEquipment(), contactChatLink()]);
  return (
    <main className={`container ${page.page}`}>
      <Breadcrumbs
        items={[
          { label: "Inicio", href: routes.home() },
          { label: "Equipos reacondicionados y de segunda" },
        ]}
      />
      <div className={page.head}>
        <h1>{HEADING}</h1>
      </div>
      <p className={page.panelLead}>
        En {STORE.name} ({STORE.address}) vendemos equipos usados en dos condiciones.
        Reacondicionada: {CONDITION_DESCRIPTIONS.like_new} Importada de segunda:{" "}
        {CONDITION_DESCRIPTIONS.used} {publishedPriceRange(products)}{" "}
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
          Pregunta por WhatsApp
        </a>{" "}
        o visita la tienda para verlos antes de comprar.
      </p>
      <CollectionJsonLd
        name={HEADING}
        url={siteAbsoluteUrl(routes.refurbishedEquipment())}
        siteUrl={siteUrl()}
        products={products}
      />
      <CatalogProducts
        products={products}
        emptyContent={
          <section className={page.empty}>
            <h2>Por ahora no hay equipos reacondicionados ni de segunda publicados</h2>
            <p>Consulta el catálogo o pregunta por WhatsApp por el equipo que necesitas.</p>
            <div className={page.actions}>
              <a
                className={buttonClass()}
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon /> Preguntar por WhatsApp
              </a>
              <ButtonLink href={routes.catalog()} variant="outline">
                Ver el catálogo
              </ButtonLink>
            </div>
          </section>
        }
      />
    </main>
  );
}
