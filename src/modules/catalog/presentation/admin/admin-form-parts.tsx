"use client";

import { useEffect, useState } from "react";

import { AlertIcon, CheckIcon } from "@/shared/ui/icons";

import styles from "./admin.module.css";
import type { AdminField } from "./admin-messages";

/** Ids que describen un campo (pista y error), o nada si no hay. */
export const describedBy = (...ids: readonly (string | false | null | undefined)[]) =>
  ids.filter(Boolean).join(" ") || undefined;

export function FieldError({ id, message }: { id: string; message: string | undefined }) {
  if (message === undefined) return null;
  return (
    <p className={styles.error} id={id}>
      <AlertIcon />
      {message}
    </p>
  );
}

/** Resultado de un formulario: el error general (se anuncia) o la confirmación de que se guardó. */
export function FormFeedback({ error, saved }: { error: string | null; saved?: string | null }) {
  if (error !== null) {
    return (
      <p className={styles.error} role="alert">
        <AlertIcon />
        {error}
      </p>
    );
  }
  return (
    <p className={styles.saved} role="status">
      {saved !== null && saved !== undefined && (
        <>
          <CheckIcon />
          {saved}
        </>
      )}
    </p>
  );
}

/**
 * Borrador editable de datos que vienen del servidor. Cuando el servidor manda otros datos (porque se
 * guardó, aquí o en otra pestaña), el borrador vuelve a ser esos; si no, se conserva lo escrito, también
 * tras un error.
 */
export function useServerDraft<T>(fromServer: () => T, signature: string) {
  const [draft, setDraft] = useState(fromServer);
  const [seen, setSeen] = useState(signature);
  if (seen !== signature) {
    setSeen(signature);
    setDraft(fromServer());
  }
  return [draft, setDraft] as const;
}

/**
 * Como en la cotización: tras un rechazo, el foco va al primer campo por corregir (en el orden de
 * `order`). Solo cuando llega una respuesta nueva (`state`), no mientras se escribe.
 */
export function useFocusFirstInvalid(
  state: object,
  fields: Partial<Record<AdminField, string>>,
  order: readonly AdminField[],
  idOf: (field: AdminField) => string,
) {
  const first = order.find((field) => fields[field] !== undefined);
  const target = first === undefined ? undefined : idOf(first);
  useEffect(() => {
    if (target !== undefined) document.getElementById(target)?.focus();
  }, [state, target]);
}
