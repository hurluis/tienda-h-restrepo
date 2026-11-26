import Link from "next/link";

import type { CategoryDto } from "@/modules/catalog";
import { catalogHref } from "@/modules/catalog/presentation";
import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";
import { Logo } from "@/shared/ui/logo";

import styles from "./site-footer.module.css";

/** Pie del prototipo aprobado (marca, categorías, ayuda y contacto) en versión clara. */
export function SiteFooter({
  categories,
  year,
}: {
  categories: readonly CategoryDto[];
  year: number;
}) {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          <section className={styles.brand} aria-label={STORE.name}>
            <Logo name={STORE.name} />
            <p>
              {STORE.tagline}. Impresoras, guillotinas, laminadoras, tóner y papelería en{" "}
              {STORE.city}: nuevos, reacondicionados e importados de segunda.
            </p>
          </section>
          <section aria-labelledby="footer-categories">
            <h2 id="footer-categories">Categorías</h2>
            <ul>
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link href={catalogHref({ categories: [category.slug] })}>{category.name}</Link>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="footer-help">
            <h2 id="footer-help">Ayuda</h2>
            <ul>
              <li>
                <Link href={routes.faq()}>Preguntas frecuentes</Link>
              </li>
              <li>
                <Link href={routes.conditionsGuide()}>Qué significa cada condición</Link>
              </li>
              <li>
                <Link href={routes.refurbishedEquipment()}>
                  Equipos reacondicionados y de segunda
                </Link>
              </li>
              <li>
                <Link href={routes.startStationeryShop()}>Equipos para montar una papelería</Link>
              </li>
              <li>
                <Link href={routes.contact()}>Cotización por correo</Link>
              </li>
              <li>
                <Link href={routes.cart()}>Cómo pedir por WhatsApp</Link>
              </li>
              <li>
                <Link href={routes.terms()}>Términos y condiciones</Link>
              </li>
              <li>
                <Link href={routes.privacy()}>Política de privacidad</Link>
              </li>
            </ul>
          </section>
          <section aria-labelledby="footer-contact">
            <h2 id="footer-contact">Contacto</h2>
            <ul>
              <li>{STORE.address}</li>
              <li>{STORE.phoneDisplay}</li>
              <li>{STORE.email}</li>
              <li>
                <a href={STORE.instagramUrl} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
              </li>
            </ul>
          </section>
        </div>
        <p className={styles.legal}>
          © {year} {STORE.name}. Todos los derechos reservados. Precios en pesos colombianos con IVA
          incluido. {STORE.hours}.
        </p>
      </div>
    </footer>
  );
}
