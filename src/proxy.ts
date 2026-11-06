import { type NextRequest, NextResponse } from "next/server";

import { PANEL_SESSION_COOKIE } from "@/server/panel-cookie";
import { panelRoutes } from "@/shared/config/panel-routes";
import { VIDEO_STORAGE_ORIGIN } from "@/shared/config/video-hosts";

/**
 * Política de seguridad de contenido del panel (ADR-0020): un nonce nuevo por petición y `strict-dynamic`,
 * en lugar de la política estática de la tienda (`'unsafe-inline'`, ADR-0013). El panel ya se renderiza en
 * cada visita (lee la sesión), así que puede llevar nonce sin perder nada. Next.js toma el nonce del
 * encabezado de la petición y lo pone en sus scripts.
 *
 * Esto no protege el acceso: la sesión se valida en cada página y en cada acción del servidor, y otra vez en
 * la base de datos. Un `matcher` mal puesto solo deja al panel con la política de la tienda.
 */
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDevelopment = process.env.NODE_ENV === "development";
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDevelopment ? " 'unsafe-eval'" : ""}`,
    // Los estilos en línea de React (atributo style) no admiten nonce.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    // El almacenamiento de videos de la tienda: `connect-src` para subir el archivo con la URL firmada
    // (XMLHttpRequest, ADR-0023) y `media-src` para la vista previa del video ya subido.
    `media-src 'self' ${VIDEO_STORAGE_ORIGIN}`,
    "font-src 'self'",
    `connect-src 'self' ${VIDEO_STORAGE_ORIGIN}${isDevelopment ? " ws: wss:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("Content-Security-Policy", policy);
  const response = needsSignIn(request)
    ? NextResponse.redirect(new URL(panelRoutes.signIn(), request.url))
    : NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", policy);
  // Fuera de los buscadores (sección 3.1.7) y nunca en cachés compartidas: cada respuesta es de una sesión.
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

/**
 * Sin la cookie no hay sesión que validar: abrir una página del panel lleva directo al ingreso con una
 * redirección del servidor, sin armar la página (también sin JavaScript). Es solo un atajo: con cookie la
 * petición sigue y la página valida la sesión (`requireAdmin`), igual que las Server Actions (POST).
 * Solo para documentos, que piden HTML: las peticiones y precargas del enrutador de Next.js piden otra cosa
 * (aquí no se ven sus encabezados propios) y, redirigidas, pedirían al ingreso un segmento que no tiene.
 */
function needsSignIn(request: NextRequest): boolean {
  return (
    request.method === "GET" &&
    (request.headers.get("accept") ?? "").includes("text/html") &&
    request.nextUrl.pathname !== panelRoutes.signIn() &&
    !request.cookies.has(PANEL_SESSION_COOKIE)
  );
}

// Debe coincidir con PANEL_SEGMENT (src/shared/config/panel-routes.ts): el matcher no admite variables.
export const config = {
  matcher: ["/trastienda-k7m2q9/:path*"],
};
