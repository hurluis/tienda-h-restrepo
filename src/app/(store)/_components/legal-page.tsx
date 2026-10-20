import type { ReactNode } from "react";

import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";
import { LOCALE } from "@/shared/kernel";

import { Breadcrumbs } from "./breadcrumbs";
import styles from "./legal-page.module.css";
import page from "./page.module.css";

// La fecha de vigencia es un día del calendario: se formatea en UTC para que no se corra un día.
const longDate = new Intl.DateTimeFormat(LOCALE, { dateStyle: "long", timeZone: "UTC" });

/** Marco de los Términos y la Política de privacidad: migas, título, vigencia y el documento. */
export function LegalPage({
  title,
  effectiveOn,
  children,
}: {
  title: string;
  /** AAAA-MM-DD. */
  effectiveOn: string;
  children: ReactNode;
}) {
  return (
    <main className={`container ${page.page} ${styles.column}`}>
      <Breadcrumbs items={[{ label: "Inicio", href: routes.home() }, { label: title }]} />
      <article className={styles.document}>
        <header className={styles.head}>
          <h1>{title}</h1>
          <p>
            Vigente desde el{" "}
            <time dateTime={effectiveOn}>
              {longDate.format(new Date(`${effectiveOn}T12:00:00Z`))}
            </time>
            .
          </p>
        </header>
        {children}
      </article>
    </main>
  );
}

/** Quién vende y responde por los datos. El NIT y la razón social solo aparecen cuando tienen valor. */
export function BusinessDetails() {
  const { legal } = STORE;
  return (
    <dl className={styles.details}>
      <div>
        <dt>Nombre comercial</dt>
        <dd>{legal.businessName}</dd>
      </div>
      {legal.legalName !== null && (
        <div>
          <dt>Razón social</dt>
          <dd>{legal.legalName}</dd>
        </div>
      )}
      {legal.taxId !== null && (
        <div>
          <dt>NIT</dt>
          <dd>{legal.taxId}</dd>
        </div>
      )}
      <div>
        <dt>Dirección</dt>
        <dd>{STORE.address}</dd>
      </div>
      <div>
        <dt>Teléfono</dt>
        <dd>{STORE.phoneDisplay}</dd>
      </div>
      <div>
        <dt>Correo</dt>
        <dd>
          <a href={`mailto:${STORE.email}`}>{STORE.email}</a>
        </dd>
      </div>
      <div>
        <dt>Horario de atención</dt>
        <dd>
          {STORE.hours.map((slot) => (
            <span key={slot.days} className={styles.line}>
              {slot.days}: {slot.time}
            </span>
          ))}
        </dd>
      </div>
    </dl>
  );
}
