import { routes } from "@/shared/config/routes";
import { ButtonLink } from "@/shared/ui/button";

import styles from "./status-page.module.css";

export default function NotFound() {
  return (
    <main className={`container ${styles.page}`}>
      <h1>No encontramos esta página</h1>
      <p>Puede que el producto se haya vendido o que el enlace haya cambiado.</p>
      <ButtonLink href={routes.catalog()}>Ver el catálogo</ButtonLink>
    </main>
  );
}
