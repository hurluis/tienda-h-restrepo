import type { Metadata } from "next";

import { CONDITION_LABELS, parseCatalogSearchParams } from "@/modules/catalog/presentation";
import { QuoteForm } from "@/modules/quotes/presentation";
import { requestQuoteAction } from "@/server/actions/quote-actions";
import { listCatalog } from "@/server/catalog-queries";
import { quoteFormEnabled } from "@/server/quotes";
import { contactChatLink } from "@/server/whatsapp";
import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";
import { buttonClass } from "@/shared/ui/button";
import { WhatsAppIcon } from "@/shared/ui/icons";

import { Breadcrumbs } from "../_components/breadcrumbs";
import page from "../_components/page.module.css";
import { VisitStore } from "../_components/visit-store";

import styles from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contacto y ubicación",
  description: `Cotiza por correo, escríbenos por WhatsApp o visita la tienda en ${STORE.city}: ${STORE.address}.`,
  alternates: { canonical: routes.contact() },
};

/** Contacto (requisitos C8 y C9): cotización por correo, WhatsApp y cómo llegar. */
export default async function ContactPage() {
  const [catalog, whatsappHref] = await Promise.all([
    listCatalog(parseCatalogSearchParams({})),
    contactChatLink(),
  ]);
  const products = catalog.items.map((product) => ({
    reference: product.reference,
    label: `${product.name} (${CONDITION_LABELS[product.condition]})`,
  }));
  return (
    <main className={`container ${page.page}`}>
      <Breadcrumbs items={[{ label: "Inicio", href: routes.home() }, { label: "Contacto" }]} />
      <div className={page.head}>
        <h1>Contacto</h1>
        <p>Te respondemos en horario de tienda.</p>
      </div>
      <div className={styles.layout}>
        <section className={page.panel} aria-labelledby="quote-title">
          <h2 id="quote-title">Solicita una cotización por correo</h2>
          <p className={page.panelLead}>
            Cuéntanos qué equipo o suministro necesitas y te enviamos la cotización.
          </p>
          {quoteFormEnabled() ? (
            <QuoteForm action={requestQuoteAction} products={products} />
          ) : (
            <p>
              Escríbenos a <a href={`mailto:${STORE.email}`}>{STORE.email}</a> o por WhatsApp.
            </p>
          )}
        </section>
        <div className={styles.side}>
          <section className={page.panel} aria-labelledby="whatsapp-title">
            <h2 id="whatsapp-title">¿Prefieres WhatsApp?</h2>
            <p className={page.panelLead}>Escríbenos y te atendemos por chat.</p>
            <a
              className={buttonClass({ size: "lg" })}
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              Escribir por WhatsApp
            </a>
          </section>
          <section className={page.panel} aria-labelledby="visit-title">
            <VisitStore titleId="visit-title" stacked />
          </section>
        </div>
      </div>
    </main>
  );
}
