"use client";

import { type FormEvent, useState } from "react";

import { LegalConsentNotice, rememberAcceptance } from "./legal-consent";
import { CURRENT_LEGAL_VERSIONS, hasAcceptedVersions } from "./legal-consent-cookie";

interface PendingOrder {
  readonly form: HTMLFormElement;
  readonly submitter: HTMLElement;
}

/** Conserva el botón para reanudar su formAction, también en formularios con varias acciones. */
export function useLegalConsentGate() {
  const [order, setOrder] = useState<PendingOrder | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    if (
      !submitter?.hasAttribute("data-whatsapp-order") ||
      hasAcceptedVersions(document.cookie, CURRENT_LEGAL_VERSIONS)
    ) {
      return;
    }
    event.preventDefault();
    setOrder({ form: event.currentTarget, submitter });
  }

  const notice =
    order === null ? null : (
      <LegalConsentNotice
        onAccept={() => {
          rememberAcceptance();
          setOrder(null);
          order.form.requestSubmit(order.submitter);
        }}
        onCancel={() => {
          setOrder(null);
          order.submitter.focus();
        }}
      />
    );

  // El aviso es hermano del formulario del pedido: nunca puede contener otro formulario.
  return { onSubmit, notice };
}
