import type { Route } from "next";
import Link from "next/link";

import { routes } from "@/shared/config/routes";
import { HomeIcon } from "@/shared/ui/icons";

import styles from "./page.module.css";

/** Migas de pan: el último elemento es la página actual y no lleva enlace. */
export function Breadcrumbs({
  items,
}: {
  items: readonly { readonly label: string; readonly href?: Route }[];
}) {
  return (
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
  );
}
