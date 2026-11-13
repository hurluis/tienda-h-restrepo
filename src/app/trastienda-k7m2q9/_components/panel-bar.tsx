import { Suspense } from "react";

import { signOutAction } from "@/server/actions/panel-session-actions";
import { currentPanelSession } from "@/server/panel-session";
import Link from "next/link";

import { panelRoutes } from "@/shared/config/panel-routes";
import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";
import { Logo } from "@/shared/ui/logo";

import styles from "./panel.module.css";

/** Barra del panel (prototipo aprobado, en claro): logo, etiqueta y, con sesión, "Ver tienda" y "Salir". */
export function PanelBar() {
  return (
    <header className={styles.bar}>
      <div className={`container ${styles.row}`}>
        <Logo name={STORE.name} />
        <span className={styles.tag}>Panel</span>
        <Suspense fallback={null}>
          <SessionLinks />
        </Suspense>
      </div>
    </header>
  );
}

async function SessionLinks() {
  const session = await currentPanelSession();
  return (
    <nav className={styles.links} aria-label="Panel">
      {session !== null && (
        <>
          <Link className={styles.link} href={panelRoutes.home()}>
            Productos
          </Link>
          <Link className={styles.link} href={panelRoutes.variants()}>
            Variantes
          </Link>
        </>
      )}
      {/* Enlace normal y no de Next: la tienda se carga con sus propios encabezados y su política. */}
      <a className={styles.link} href={routes.home()}>
        {session === null ? "Ir a la tienda" : "Ver tienda"}
      </a>
      {session !== null && (
        <form action={signOutAction}>
          <button type="submit" className={styles.link}>
            Salir
          </button>
        </form>
      )}
    </nav>
  );
}
