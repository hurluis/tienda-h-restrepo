import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";

import type { CategoryDto } from "@/modules/catalog";
import { catalogHref } from "@/modules/catalog/presentation";
import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";
import { CartIcon, ChevronRightIcon, PhoneIcon, SearchIcon, TagIcon } from "@/shared/ui/icons";
import { Logo } from "@/shared/ui/logo";

import { CartUnits } from "./cart-units";
import { MenuDrawer } from "./menu-drawer";
import { SearchQuerySync } from "./search-query-sync";
import styles from "./site-header.module.css";

/**
 * Encabezado del prototipo aprobado en versión clara (ADR-0016): buscador al centro, "Contacto"
 * (ubicación, correo y WhatsApp están en esa página), "Ofertas" integrada y carrito con contador. Sin "Pedidos por WhatsApp" ni franja de categorías:
 * las categorías quedan en el menú del celular, el inicio y los filtros del catálogo.
 */
export function SiteHeader({ categories }: { categories: readonly CategoryDto[] }) {
  const units = (className?: string, hideWhenEmpty = false) => (
    <Suspense fallback={<span className={className} hidden />}>
      <CartUnits className={className} hideWhenEmpty={hideWhenEmpty} />
    </Suspense>
  );
  return (
    <header className={styles.header}>
      <div className={`container ${styles.row}`}>
        <MenuDrawer className={styles.menu}>
          <nav aria-label="Menú principal">
            <Link href={routes.home()}>Inicio</Link>
            <Link href={routes.catalog()}>Todo el catálogo</Link>
            <p>Categorías</p>
            {categories.map((category) => (
              <Link key={category.slug} href={catalogHref({ categories: [category.slug] })}>
                {category.name}
                <ChevronRightIcon />
              </Link>
            ))}
            <p>Comprar por</p>
            <Link href={catalogHref({ onSale: true })}>Ofertas vigentes</Link>
            <Link href={catalogHref({ conditions: ["like_new"] })}>Equipos reacondicionados</Link>
            <Link href={catalogHref({ conditions: ["used"] })}>Equipos importados de segunda</Link>
            <Link href={catalogHref({ financing: true })}>Con financiamiento</Link>
            <p>Tienda</p>
            <Link href={routes.cart()}>Carrito</Link>
            <Link href={routes.contact()}>Contacto y ubicación</Link>
            <Link href={routes.faq()}>Preguntas frecuentes</Link>
          </nav>
        </MenuDrawer>
        <span className={styles.logo}>
          <Logo name={STORE.name} loading="eager" />
        </span>
        {/* next/form navega sin recargar y precarga el catálogo; sin JavaScript es un GET normal. */}
        <Form action={routes.catalog()} role="search" className={styles.search}>
          <label htmlFor="site-search" className="sr-only">
            Buscar en la tienda
          </label>
          <input
            id="site-search"
            name="q"
            type="search"
            placeholder="Buscar impresoras, tóner, papelería…"
            autoComplete="off"
            enterKeyHint="search"
          />
          <Suspense>
            <SearchQuerySync inputId="site-search" />
          </Suspense>
          <button type="submit">
            <SearchIcon />
            <span className="sr-only">Buscar</span>
          </button>
        </Form>
        <nav className={styles.links} aria-label="Tienda">
          <Link href={routes.contact()} className={styles.link}>
            <PhoneIcon />
            <span>
              <small>Visítanos o escríbenos</small>
              <b>Contacto</b>
            </span>
          </Link>
          <Link href={catalogHref({ onSale: true })} className={`${styles.link} ${styles.offers}`}>
            <TagIcon />
            <b>Ofertas</b>
          </Link>
          <Link href={routes.cart()} className={`${styles.link} ${styles.cart}`}>
            <CartIcon />
            <b>Carrito</b>
            {units(styles.count)}
          </Link>
        </nav>
        <Link href={routes.cart()} className={styles.mobileCart}>
          <CartIcon />
          <span className="sr-only">Carrito</span>
          {units(`${styles.count} ${styles.countBubble}`, true)}
        </Link>
      </div>
    </header>
  );
}
