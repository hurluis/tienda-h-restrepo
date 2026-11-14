import type { Route } from "next";
import Link from "next/link";

import { routes } from "@/shared/config/routes";
import { siteUrl } from "@/server/site";
import { BreadcrumbJsonLd } from "@/shared/seo/breadcrumb-json-ld";
import { HomeIcon } from "@/shared/ui/icons";

import { BackButton } from "./back-button";
import styles from "./page.module.css";

/**
 * Migas de pan: el último elemento es la página actual y no lleva enlace. Antes de las migas va la
 * flecha "Volver"; sin historial lleva a la miga anterior (la categoría, desde una ficha).
 */
export function Breadcrumbs({
  items,
}: {
  items: readonly { readonly label: string; readonly href?: Route }[];
}) {
  const parent = items.findLast((item) => item.href !== undefined)?.href;
  return (
    <div className={styles.crumbBar}>
      <BreadcrumbJsonLd items={items} siteUrl={siteUrl()} />
      {parent !== undefined && <BackButton fallbackHref={parent} />}
      <nav aria-label="Ruta">
        <ol className={styles.crumbs}>
          {items.map((item) => (
            <li key={item.label} aria-current={item.href === undefined ? "page" : undefined}>
              {item.href === undefined ? (
                item.label
              ) : (
                <Link href={item.href}>
                  {item.href === routes.home() && <HomeIcon />}
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
