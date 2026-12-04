"use client";

import { useEffect, useId, useRef, useState } from "react";

import { routes } from "@/shared/config/routes";
import { Button } from "@/shared/ui/button";

import {
  CURRENT_LEGAL_VERSIONS,
  LEGAL_CONSENT_COOKIE,
  LEGAL_CONSENT_MAX_AGE_SECONDS,
  legalConsentValue,
} from "./legal-consent-cookie";
import styles from "./legal-consent.module.css";

export function rememberAcceptance() {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${LEGAL_CONSENT_COOKIE}=${legalConsentValue(CURRENT_LEGAL_VERSIONS)}; Path=/; Max-Age=${LEGAL_CONSENT_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
}

export function LegalConsentNotice({
  onAccept,
  onCancel,
}: {
  onAccept: () => void;
  onCancel: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const ready = terms && privacy;
  const titleId = useId();
  const hintId = useId();
  // Modal nativo: el resto de la página queda inerte; el foco solo recorre el aviso (y la barra del navegador).
  useEffect(() => {
    const modal = dialog.current;
    modal?.showModal();
    return () => modal?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        dialog.current?.close();
        onCancel();
      }}
    >
      <form
        className={styles.panel}
        onSubmit={(event) => {
          event.preventDefault();
          if (ready) {
            dialog.current?.close();
            onAccept();
          }
        }}
      >
        <h2 id={titleId}>Antes de enviar tu pedido</h2>
        <p className={styles.lead}>
          Para enviar tu pedido por WhatsApp, acepta nuestros Términos y condiciones y nuestra
          Política de privacidad. Puedes leerlos antes; se abren en otra pestaña.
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
          Aceptar y continuar a WhatsApp
        </Button>
        <Button
          variant="outline"
          size="lg"
          block
          onClick={() => {
            dialog.current?.close();
            onCancel();
          }}
        >
          Cancelar
        </Button>
      </form>
    </dialog>
  );
}
