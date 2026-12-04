import Script from "next/script";

/**
 * Google Analytics 4 para todos los visitantes de la tienda (decisión del dueño, 2026-12-04). La
 * Política de privacidad lo explica en "Cookies"; la aceptación expresa de los documentos se pide al
 * enviar un pedido. GA4 registra las navegaciones internas solo.
 */
export function Analytics({ measurementId }: { measurementId: string }) {
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      {/* El identificador ya pasó por la validación del entorno (G-XXXX): no puede inyectar código. */}
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config",${JSON.stringify(measurementId)});`}
      </Script>
    </>
  );
}
