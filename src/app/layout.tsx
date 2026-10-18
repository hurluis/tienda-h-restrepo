import type { Metadata, Viewport } from "next";
import { Archivo, Roboto } from "next/font/google";

import { siteUrl } from "@/server/site";
import { STORE } from "@/shared/config/store";

import "./globals.css";

// Roboto: la fuente abierta más parecida a Amazon Ember en forma y ancho (ADR-0016).
const roboto = Roboto({
  subsets: ["latin"],
  variable: "--font-roboto",
  display: "swap",
});
// Fuente variable con eje de ancho: el logotipo usa la versión condensada (font-stretch: 68 %).
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `Fotocopiadoras e impresoras en ${STORE.city} | ${STORE.name}`,
    template: `%s | ${STORE.name}`,
  },
  description:
    "Fotocopiadoras e impresoras nuevas, como nuevas y de segunda mano en Medellín. Tóner y suministros. Pide por WhatsApp.",
  openGraph: { type: "website", locale: "es_CO", siteName: STORE.name },
};

// Mismo valor que el token --card: los metadatos no pueden leer variables CSS.
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={`${roboto.variable} ${archivo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
