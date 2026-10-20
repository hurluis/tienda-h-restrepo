import { panelRoutes } from "@/shared/config/panel-routes";
import { ButtonLink } from "@/shared/ui/button";

import styles from "./_components/panel.module.css";

/** Un producto que ya no existe o un enlace mal copiado dentro del panel. */
export default function PanelNotFound() {
  return (
    <div className={styles.status}>
      <h1>No encontramos esta página</h1>
      <p>
        Puede que el enlace esté incompleto o que el producto ya no exista. Búscalo en la lista.
      </p>
      <ButtonLink href={panelRoutes.home()}>Ver los productos</ButtonLink>
    </div>
  );
}
