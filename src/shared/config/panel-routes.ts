import type { Route } from "next";

/**
 * Segmento de la ruta oculta del panel (sección 3). No se enlaza desde la tienda, no está en el sitemap ni en
 * robots.txt y responde con `noindex`. Ocultarla es solo una capa extra: la seguridad está en el ingreso y en
 * la sesión que valida el servidor y la base de datos en cada acción (ADR-0020). Si cambia, cambia también el
 * `matcher` de `src/proxy.ts`, que no admite variables.
 */
export const PANEL_SEGMENT = "trastienda-k7m2q9";

/** Rutas del panel. Un solo lugar para construir sus enlaces. */
export const panelRoutes = {
  home: () => `/${PANEL_SEGMENT}` as const,
  signIn: () => `/${PANEL_SEGMENT}/ingreso` as const,
  newProduct: () => `/${PANEL_SEGMENT}/productos/nuevo` as const,
  // Con un id cualquiera las rutas tipadas no pueden comprobar el segmento dinámico; existe la página.
  product: (id: string) => `/${PANEL_SEGMENT}/productos/${encodeURIComponent(id)}` as Route,
  variants: () => `/${PANEL_SEGMENT}/variantes` as const,
  bulkDiscount: () => `/${PANEL_SEGMENT}/descuentos` as const,
};
