import Link from "next/link";

import { panelRoutes } from "@/shared/config/panel-routes";
import { ChevronLeftIcon } from "@/shared/ui/icons";

import styles from "./panel.module.css";

/** Título de una página del panel con el regreso a la lista de productos, como el editor. */
export function PanelPageHeader({ title }: { title: string }) {
  return (
    <header className={styles.header}>
      <Link className={styles.back} href={panelRoutes.home()}>
        <ChevronLeftIcon />
        Productos
      </Link>
      <h1>{title}</h1>
    </header>
  );
}
