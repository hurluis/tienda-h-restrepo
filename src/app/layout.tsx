import type { Metadata, Viewport } from "next";
import { Inter, Roboto } from "next/font/google";

import { searchServices, siteUrl } from "@/server/site";
import { STORE } from "@/shared/config/store";
import { staticPageMetadata } from "@/shared/seo/metadata";

import "./globals.css";

// Roboto: la fuente abierta más parecida a Amazon Ember en forma y ancho (ADR-0016).
const roboto = Roboto({
  subsets: ["latin"],
  variable: "--font-roboto",
  display: "swap",
});

// Inter 500 solo para la cifra del precio (ADR-0016, 2026-10-31): un único peso, solo el subconjunto latino
// (cifras y puntuación) y el respaldo con size-adjust que calcula next/font, para que el cambio de fuente no
// mueva nada. Se sirve desde el propio dominio. Sin precarga: la foto es el LCP del inicio y de la ficha, y
// precargar Inter (24 KB) lo empeoró entre 76 y 190 ms en la medición del ADR-0016.
const inter = Inter({
  subsets: ["latin"],
  weight: "500",
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: true,
  preload: false,
});

export const metadata: Metadata = {
  ...staticPageMetadata("home", siteUrl()),
  metadataBase: new URL(siteUrl()),
  title: {
    default: `Impresoras y papelería en ${STORE.city} | ${STORE.name}`,
    template: `%s | ${STORE.name}`,
  },
  verification: verification(),
};

/** Etiquetas de verificación de Search Console y Bing Webmaster, solo si el dueño puso sus códigos. */
function verification(): Metadata["verification"] {
  const { googleSiteVerification: google, bingSiteVerification: bing } = searchServices();
  return {
    ...(google !== null && { google }),
    ...(bing !== null && { other: { "msvalidate.01": bing } }),
  };
}

// themeColor tiene el mismo valor que el token --card: los metadatos no pueden leer variables CSS.
// colorScheme repite el de tokens.css: es la forma estándar de decir "no oscurezcas esta página".
export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "only light" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={`${roboto.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
