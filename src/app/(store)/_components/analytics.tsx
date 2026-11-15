"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";

import { CURRENT_LEGAL_VERSIONS, hasAcceptedVersions } from "./legal-consent-cookie";

const noSubscription = () => () => {};
const notOnServer = () => false;
const acceptedTerms = () => hasAcceptedVersions(document.cookie, CURRENT_LEGAL_VERSIONS);

/**
 * Google Analytics 4. Solo carga en el navegador de quien ya aceptó los documentos legales, que
 * deben mencionar la medición. ponytail: lee la cookie al pintar; si la aceptación ocurre en esta
 * visita, la medición empieza en la página siguiente. GA4 registra las navegaciones internas solo.
 */
export function Analytics({ measurementId }: { measurementId: string }) {
  const accepted = useSyncExternalStore(noSubscription, acceptedTerms, notOnServer);
  if (!accepted) return null;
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
