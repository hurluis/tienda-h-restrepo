import Link from "next/link";

import { getCatalogSeoSnapshot } from "@/server/catalog-queries";
import { siteUrl } from "@/server/site";
import { contactChatLink } from "@/server/whatsapp";
import { CATEGORY_COPY, CATEGORY_SEARCH_NAMES } from "@/shared/config/category-copy";
import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";
import { formatCop } from "@/shared/kernel";
import { pageMetadata } from "@/shared/seo/metadata";
import { ButtonLink, buttonClass } from "@/shared/ui/button";
import { WhatsAppIcon } from "@/shared/ui/icons";

import { Breadcrumbs } from "../_components/breadcrumbs";
import page from "../_components/page.module.css";

const CATEGORIES = [
  "impresoras-y-produccion",
  "guillotinas",
  "laminadoras",
  "argolladoras-y-perforadoras",
  "toneres-y-suministros",
  "papeleria",
  "identificacion",
] as const;

export const metadata = pageMetadata({
  siteUrl: siteUrl(),
  path: routes.startStationeryShop(),
  title: "Equipos para montar una papelería en Medellín",
  description:
    "Equipos e insumos para tu papelería o centro de copiado en Medellín. Compara categorías y precios publicados con IVA; cotiza por WhatsApp o en la tienda.",
  image: routes.socialImage(),
});

export default async function StartStationeryShopPage() {
  const [catalog, whatsappHref] = await Promise.all([getCatalogSeoSnapshot(), contactChatLink()]);
  return (
    <main className={`container ${page.page}`}>
      <Breadcrumbs
        items={[{ label: "Inicio", href: routes.home() }, { label: "Montar una papelería" }]}
      />
      <div className={page.head}>
        <h1>Equipos e insumos para montar una papelería o centro de copiado</h1>
      </div>
      <p className={page.panelLead}>
        Para montar una papelería o centro de copiado suele hacer falta una{" "}
        <Link href={routes.category("impresoras-y-produccion")}>
          impresora, multifuncional o fotocopiadora
        </Link>
        , <Link href={routes.category("guillotinas")}>guillotinas</Link>,{" "}
        <Link href={routes.category("laminadoras")}>laminadoras</Link> y{" "}
        <Link href={routes.category("argolladoras-y-perforadoras")}>
          argolladoras y perforadoras
        </Link>
        . También necesitas{" "}
        <Link href={routes.category("toneres-y-suministros")}>tóneres y suministros</Link>,{" "}
        <Link href={routes.category("papeleria")}>papelería</Link> y artículos de{" "}
        <Link href={routes.category("identificacion")}>identificación</Link>. Todas estas categorías
        se consiguen en {STORE.name}, {STORE.address}; consulta la disponibilidad de cada ficha.
      </p>
      {CATEGORIES.map((slug) => {
        const category = catalog.categories.find((item) => item.slug === slug);
        const products = catalog.products.filter((product) => product.category.slug === slug);
        if (!category || products.length === 0) return null;
        const name = CATEGORY_SEARCH_NAMES[slug] ?? category.name;
        const min = Math.min(...products.map((product) => product.price.amount));
        return (
          <section key={slug} className={page.panel} aria-labelledby={`guide-${slug}`}>
            <h2 id={`guide-${slug}`}>{name}</h2>
            <p className={page.panelLead}>{CATEGORY_COPY[slug]}</p>
            <p className={page.panelLead}>Precios publicados con IVA: desde {formatCop(min)}.</p>
            <ButtonLink href={routes.category(slug)} variant="outline">
              Ver {category.name.toLocaleLowerCase("es-CO")}
            </ButtonLink>
          </section>
        );
      })}
      <section className={page.panel}>
        <h2>Cotiza lo que necesitas para tu papelería</h2>
        <p className={page.panelLead}>
          Escríbenos por WhatsApp o visita la tienda en {STORE.address}.
        </p>
        <a className={buttonClass()} href={whatsappHref} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon /> Cotizar por WhatsApp
        </a>
      </section>
    </main>
  );
}
