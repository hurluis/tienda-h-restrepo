import type { Metadata, Viewport } from "next";
import { Roboto } from "next/font/google";

import { siteUrl } from "@/server/site";
import { STORE } from "@/shared/config/store";

import "./globals.css";

// Roboto: la fuente abierta más parecida a Amazon Ember en forma y ancho (ADR-0016).
const roboto = Roboto({
  subsets: ["latin"],
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `Impresoras, fotocopiadoras y papelería en ${STORE.city} | ${STORE.name}`,
    template: `%s | ${STORE.name}`,
  },
  description:
    "Impresoras, guillotinas, laminadoras, tóner, papelería y equipos de oficina en Medellín: nuevos, reacondicionados e importados de segunda. Pide por WhatsApp.",
  openGraph: { type: "website", locale: "es_CO", siteName: STORE.name },
};

// Mismo valor que el token --card: los metadatos no pueden leer variables CSS.
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={roboto.variable}>
      <body>{children}</body>
    </html>
  );
}
