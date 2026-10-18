import type { NextConfig } from "next";

const isDevelopment = process.env.NODE_ENV === "development";

/**
 * Política de seguridad de contenido estática (ADR-0013). No usa nonce porque la tienda se sirve
 * prerenderizada (ADR-0006) y Next.js inyecta scripts en línea; el panel, que será dinámico,
 * tendrá su propia política con nonce.
 * `form-action` incluye WhatsApp porque, sin JavaScript, el pedido termina en una redirección a wa.me.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDevelopment ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://wa.me https://api.whatsapp.com",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // HTTPS obligatorio (sección 3.1.4). Vercel ya lo envía en sus dominios; esto cubre el autoalojamiento.
  ...(isDevelopment
    ? []
    : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  // Modelo de renderizado de Next 16: prerender con "use cache" + Suspense (ADR-0006).
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Los enlaces internos se validan en tiempo de compilación.
  typedRoutes: true,
  poweredByHeader: false,
  images: {
    formats: ["image/webp"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
