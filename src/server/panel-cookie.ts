import { SESSION_LIFETIME_SECONDS } from "@/modules/identity";
import { panelRoutes } from "@/shared/config/panel-routes";

/*
 * Cookie de la sesión del panel (ADR-0020, decisión 4). Aparte de `panel-session.ts` para que `src/proxy.ts`
 * la reconozca sin cargar el contenedor. El token viaja solo aquí: `HttpOnly` (el JavaScript de la página no
 * la lee), `Secure`, `SameSite=Strict` (otro sitio no puede usarla) y con la ruta del panel como `Path`, así
 * que el navegador no la envía a la tienda. Vence con la sesión, a las 12 horas.
 */

export const PANEL_SESSION_COOKIE = "__Secure-jhr-panel";

/** Los atributos con que se guarda y con que se borra: si no coinciden, el navegador no la borra. */
export const PANEL_SESSION_COOKIE_ATTRIBUTES = {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  path: panelRoutes.home(),
} as const;

export const PANEL_SESSION_MAX_AGE_SECONDS = SESSION_LIFETIME_SECONDS;
