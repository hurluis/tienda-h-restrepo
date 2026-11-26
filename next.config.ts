import type { NextConfig } from "next";

const isDevelopment = process.env.NODE_ENV === "development";

/**
 * Videos de la ficha (ADR-0021): los reproductores de YouTube y Vimeo van en un `iframe` y los archivos,
 * en `<video>`. Una dirección nueva exige cambiar también `src/shared/config/video-hosts.ts` y la
 * restricción de la base de datos; `video-hosts.test.ts` verifica que esta lista y la del dominio coincidan.
 * Se repite aquí porque la documentación de Next solo garantiza importaciones CommonJS (o el resolvedor
 * nativo de Node, sin el alias `@/`) en `next.config.ts`.
 */
const VIDEO_FRAME_ORIGINS = ["https://www.youtube-nocookie.com", "https://player.vimeo.com"];
const VIDEO_FILE_ORIGINS = ["https://sehqyucqizmfbfkphgpy.supabase.co"];

/**
 * Política de seguridad de contenido estática de la tienda (ADR-0013). No usa nonce porque la tienda se
 * sirve prerenderizada (ADR-0006) y Next.js inyecta scripts en línea. El panel, que es dinámico, tiene su
 * propia política con nonce en `src/proxy.ts` (ADR-0020) y queda fuera de esta.
 * `form-action` incluye WhatsApp porque, sin JavaScript, el pedido termina en una redirección a wa.me.
 */
// Google Analytics 4 solo amplía la política si el dueño configuró su identificador (ver analytics.tsx).
const analytics = process.env.GA_MEASUREMENT_ID
  ? {
      script: " https://www.googletagmanager.com",
      connect:
        " https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
      img: " https://*.google-analytics.com https://*.googletagmanager.com",
    }
  : { script: "", connect: "", img: "" };

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${analytics.script}${isDevelopment ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${analytics.img}`,
  `frame-src ${VIDEO_FRAME_ORIGINS.join(" ")}`,
  `media-src 'self' ${VIDEO_FILE_ORIGINS.join(" ")}`,
  "font-src 'self'",
  `connect-src 'self'${analytics.connect}${isDevelopment ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://wa.me https://api.whatsapp.com",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // HTTPS obligatorio (sección 3.1.4). Vercel ya lo envía en sus dominios; esto cubre el autoalojamiento.
  ...(isDevelopment
    ? []
    : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

/**
 * La tienda se publica con dominio propio: en producción, cualquier visita por una dirección `*.vercel.app`
 * (la del proyecto o la de un despliegue) se redirige permanentemente (308) al mismo camino del dominio. Las vistas previas
 * (`VERCEL_ENV` distinto de "production") no se tocan, y sin dominio propio en NEXT_PUBLIC_SITE_URL no hay
 * regla: redirigir una dirección `vercel.app` a otra sería un bucle.
 */
const canonicalSite = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ?? "";
const redirectToCanonical =
  process.env.VERCEL_ENV === "production" &&
  /^https:\/\//.test(canonicalSite) &&
  !new URL(canonicalSite).hostname.endsWith(".vercel.app");
const canonicalRedirects = redirectToCanonical
  ? [
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: ".*\\.vercel\\.app" }],
        destination: `${canonicalSite}/:path*`,
        permanent: true,
      },
    ]
  : [];

const nextConfig: NextConfig = {
  // Modelo de renderizado de Next 16: prerender con "use cache" + Suspense (ADR-0006).
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Los enlaces internos se validan en tiempo de compilación.
  typedRoutes: true,
  poweredByHeader: false,
  images: {
    // AVIF primero: con la misma calidad visual pesa ~40 % menos que WebP en las fotos del catálogo, y la
    // foto es el LCP de la ficha y del inicio (ADR-0022). Los navegadores sin AVIF reciben WebP.
    formats: ["image/avif", "image/webp"],
    // El optimizador solo acepta las fotos de la tienda: las del catálogo y las que sube el panel, sin consulta.
    localPatterns: [
      { pathname: "/images/productos/**", search: "" },
      { pathname: "/fotos/**", search: "" },
    ],
  },
  experimental: {
    serverActions: {
      // Una foto del panel pesa hasta 1,5 MB (ADR-0020), más lo que agrega el formulario multipart.
      bodySizeLimit: "2mb",
    },
  },
  // Los navegadores piden /favicon.ico aunque la página declare icon.png; sin esto responde 404.
  async redirects() {
    return [
      { source: "/favicon.ico", destination: "/icon.png", permanent: true },
      ...canonicalRedirects,
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Toda la tienda menos el panel (PANEL_SEGMENT), que define su política en src/proxy.ts.
      {
        source: "/((?!trastienda-k7m2q9(?:/|$)).*)",
        headers: [{ key: "Content-Security-Policy", value: contentSecurityPolicy }],
      },
    ];
  },
};

export default nextConfig;
