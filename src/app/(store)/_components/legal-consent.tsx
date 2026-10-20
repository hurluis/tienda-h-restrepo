"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

import { routes } from "@/shared/config/routes";
import { Button } from "@/shared/ui/button";

import {
  CURRENT_LEGAL_VERSIONS,
  hasAcceptedVersions,
  LEGAL_CONSENT_COOKIE,
  LEGAL_CONSENT_MAX_AGE_SECONDS,
  legalConsentValue,
} from "./legal-consent-cookie";
import styles from "./legal-consent.module.css";

const noSubscription = () => () => {};
const readCookies = () => document.cookie;
/*
 * En el servidor (y al hidratar) no se conoce la cookie, así que el aviso no existe en el HTML: los
 * buscadores reciben la página completa y la hidratación no encuentra diferencias. El aviso aparece
 * justo después, solo en el navegador.
 */
const unknownOnServer = () => null;

function rememberAcceptance() {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${LEGAL_CONSENT_COOKIE}=${legalConsentValue(CURRENT_LEGAL_VERSIONS)}; Path=/; Max-Age=${LEGAL_CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}

/**
 * Aviso de aceptación al entrar a la tienda (pedido del dueño): dos casillas separadas, una por
 * documento. Vuelve a aparecer si cambia la versión de alguno. En las páginas de los documentos no
 * se muestra, para que se puedan leer.
 */
export function LegalConsentNotice() {
  const cookies = useSyncExternalStore(noSubscription, readCookies, unknownOnServer);
  const [accepted, setAccepted] = useState(false);
  const pathname = usePathname();
  const readingDocument = pathname === routes.terms() || pathname === routes.privacy();
  if (
    cookies === null ||
    accepted ||
    readingDocument ||
    hasAcceptedVersions(cookies, CURRENT_LEGAL_VERSIONS)
  ) {
    return null;
  }
  return (
    <ConsentDialog
      onAccept={() => {
        rememberAcceptance();
        setAccepted(true);
      }}
    />
  );
}

function ConsentDialog({ onAccept }: { onAccept: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const ready = terms && privacy;
  const titleId = useId();
  const hintId = useId();
  // Modal nativo: el resto de la página queda inerte; el foco solo recorre el aviso (y la barra del navegador).
  useEffect(() => dialog.current?.showModal(), []);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={titleId}
      closedby="none"
      // Escape no lo cierra: hace falta aceptar los dos documentos.
      onCancel={(event) => event.preventDefault()}
      // Respaldo para navegadores que cierran igual con un segundo Escape.
      onClose={(event) => {
        if (event.currentTarget.isConnected) event.currentTarget.showModal();
      }}
    >
      <form
        className={styles.panel}
        onSubmit={(event) => {
          event.preventDefault();
          if (ready) onAccept();
        }}
      >
        <h2 id={titleId}>Antes de continuar</h2>
        <p className={styles.lead}>
          Para usar la tienda, acepta nuestros Términos y condiciones y nuestra Política de
          privacidad. Puedes leerlos antes; se abren en otra pestaña.
        </p>
        <div className={styles.choices} role="group" aria-describedby={ready ? undefined : hintId}>
          <div className={styles.choice}>
            <label>
              <input
                type="checkbox"
                checked={terms}
                onChange={(event) => setTerms(event.target.checked)}
              />
              Acepto los Términos y condiciones
            </label>
            <a
              href={routes.terms()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Leer los Términos y condiciones (se abre en otra pestaña)"
            >
              Leer
            </a>
          </div>
          <div className={styles.choice}>
            <label>
              <input
                type="checkbox"
                checked={privacy}
                onChange={(event) => setPrivacy(event.target.checked)}
              />
              Acepto la Política de privacidad
            </label>
            <a
              href={routes.privacy()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Leer la Política de privacidad (se abre en otra pestaña)"
            >
              Leer
            </a>
          </div>
        </div>
        {!ready && (
          <p id={hintId} className={styles.hint}>
            Marca las dos casillas para continuar.
          </p>
        )}
        <Button type="submit" size="lg" block disabled={!ready}>
          Continuar
        </Button>
      </form>
    </dialog>
  );
}
