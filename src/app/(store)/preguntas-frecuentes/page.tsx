import Link from "next/link";

import { siteUrl } from "@/server/site";
import { routes } from "@/shared/config/routes";
import { FaqJsonLd } from "@/shared/seo/faq-json-ld";
import { staticPageMetadata } from "@/shared/seo/metadata";

import { Breadcrumbs } from "../_components/breadcrumbs";
import { STORE_FAQ, STORE_SUMMARY } from "../_components/faq-content";
import document from "../_components/legal-page.module.css";
import page from "../_components/page.module.css";

export const metadata = staticPageMetadata("faq", siteUrl());

export default function FaqPage() {
  return (
    <main className={`container ${page.page} ${document.column}`}>
      <FaqJsonLd entries={STORE_FAQ} siteUrl={siteUrl()} />
      <Breadcrumbs
        items={[{ label: "Inicio", href: routes.home() }, { label: "Preguntas frecuentes" }]}
      />
      <article className={document.document}>
        <header className={document.head}>
          <h1>Preguntas frecuentes</h1>
        </header>
        <section aria-labelledby="faq-resumen">
          <h2 id="faq-resumen">En resumen</h2>
          <ul>
            {STORE_SUMMARY.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
        {STORE_FAQ.map((entry) => (
          <section key={entry.question}>
            <h2>{entry.question}</h2>
            <p>{entry.answer}</p>
          </section>
        ))}
        <p>
          Consulta el <Link href={routes.catalog()}>catálogo</Link> o visita{" "}
          <Link href={routes.contact()}>Contacto</Link> para hablar con la tienda.
        </p>
      </article>
    </main>
  );
}
