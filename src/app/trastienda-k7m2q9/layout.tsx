import type { Metadata } from "next";
import { connection } from "next/server";

import { PanelBar } from "./_components/panel-bar";
import styles from "./_components/panel.module.css";

export const metadata: Metadata = {
  title: "Panel",
  // Fuera de los buscadores (sección 3.1.7); el proxy también envía X-Robots-Tag.
  robots: { index: false, follow: false },
};

// El panel no tiene armazón prerenderizado: espera la petición antes de pintar nada.
export const instant = false;

/**
 * Marco del panel de administración (ruta oculta, ADR-0020). Todo se arma en cada petición porque la
 * CSP del panel lleva un nonce nuevo cada vez (`src/proxy.ts`) y Next.js solo se lo pone a los scripts que
 * renderiza en la petición: un armazón de la compilación saldría sin nonce y el navegador lo bloquearía.
 * Cada página valida la sesión por su cuenta.
 */
export default async function PanelLayout({ children }: LayoutProps<"/trastienda-k7m2q9">) {
  await connection();
  return (
    <>
      <PanelBar />
      <main className={`container ${styles.main}`}>{children}</main>
    </>
  );
}
