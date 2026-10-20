"use client";

import { useActionState, useEffect } from "react";

import { routes } from "@/shared/config/routes";
import { buttonClass } from "@/shared/ui/button";
import { AlertIcon, CheckIcon } from "@/shared/ui/icons";

import { QUOTE_MESSAGE_MAX, type QuoteField } from "../domain";

import styles from "./quote-form.module.css";
import {
  IDLE_QUOTE_STATE,
  QUOTE_FAILED_MESSAGE,
  QUOTE_FIELD_ERRORS,
  QUOTE_TRAP_FIELD,
  type QuoteFormAction,
} from "./quote-form-state";

/** Formulario "Solicita una cotización por correo" (requisito C9). Valida el servidor. */
export function QuoteForm({
  action,
  products,
}: {
  action: QuoteFormAction;
  products: readonly { readonly reference: string; readonly label: string }[];
}) {
  const [state, formAction, pending] = useActionState(action, IDLE_QUOTE_STATE);
  // Como en el prototipo, el foco va al primer campo por corregir (los errores llegan en orden).
  useEffect(() => {
    const [first] = state.fields;
    if (first !== undefined) document.getElementById(`quote-${first}`)?.focus();
  }, [state]);

  if (state.status === "sent") {
    return (
      <div className={styles.sent} role="status">
        <span className={styles.mark}>
          <CheckIcon />
        </span>
        <h3>Recibimos tu solicitud, {state.firstName}.</h3>
        <p>Te enviaremos la cotización a {state.email}.</p>
      </div>
    );
  }

  const invalid = (field: QuoteField) => state.fields.includes(field);
  const error = (field: QuoteField) =>
    invalid(field) ? (
      <p className={styles.error} id={`quote-${field}-error`}>
        <AlertIcon />
        {QUOTE_FIELD_ERRORS[field]}
      </p>
    ) : null;
  const describedBy = (field: QuoteField) => (invalid(field) ? `quote-${field}-error` : undefined);
  const value = (field: string) => state.values[field] ?? "";

  return (
    <form action={formAction} className={styles.form} noValidate>
      <div className={styles.field}>
        <label htmlFor="quote-fullName">Nombre completo</label>
        <input
          id="quote-fullName"
          name="fullName"
          autoComplete="name"
          required
          defaultValue={value("fullName")}
          aria-invalid={invalid("fullName")}
          aria-describedby={describedBy("fullName")}
        />
        {error("fullName")}
      </div>
      <div className={styles.field}>
        <label htmlFor="quote-mobile">Celular</label>
        <div className={styles.prefix}>
          <span>+57</span>
          <input
            id="quote-mobile"
            name="mobile"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="300 123 4567"
            required
            defaultValue={value("mobile")}
            aria-invalid={invalid("mobile")}
            aria-describedby={describedBy("mobile")}
          />
        </div>
        {error("mobile")}
      </div>
      <div className={styles.field}>
        <label htmlFor="quote-email">Correo electrónico</label>
        <input
          id="quote-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          defaultValue={value("email")}
          aria-invalid={invalid("email")}
          aria-describedby={describedBy("email")}
        />
        {error("email")}
      </div>
      <div className={styles.field}>
        <label htmlFor="quote-company">
          Empresa o papelería <span className={styles.optional}>(opcional)</span>
        </label>
        <input
          id="quote-company"
          name="company"
          autoComplete="organization"
          defaultValue={value("company")}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="quote-product">
          Producto de interés <span className={styles.optional}>(opcional)</span>
        </label>
        {/* React no aplica un `defaultValue` nuevo a un select montado: la clave lo vuelve a crear. */}
        <select
          key={value("productReference")}
          id="quote-product"
          name="productReference"
          className={styles.select}
          defaultValue={value("productReference")}
        >
          <option value="">Selecciona un producto</option>
          {products.map((product) => (
            <option key={product.reference} value={product.reference}>
              {product.label}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.field}>
        <label htmlFor="quote-message">Mensaje</label>
        <textarea
          id="quote-message"
          name="message"
          maxLength={QUOTE_MESSAGE_MAX}
          placeholder="Ej.: necesito una multifuncional para unas 20.000 copias al mes"
          defaultValue={value("message")}
        />
      </div>
      {/* Dos aceptaciones separadas (Ley 1581 de 2012), cada una con su documento al lado. */}
      <div className={styles.consents}>
        <div>
          <div className={styles.consent}>
            <label className={styles.check}>
              <input
                id="quote-termsConsent"
                type="checkbox"
                name="termsConsent"
                defaultChecked={value("termsConsent") === "on"}
                aria-invalid={invalid("termsConsent")}
                aria-describedby={describedBy("termsConsent")}
              />
              Acepto los Términos y condiciones
            </label>
            <a
              className={styles.read}
              href={routes.terms()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Leer los Términos y condiciones (se abre en otra pestaña)"
            >
              Leer
            </a>
          </div>
          {error("termsConsent")}
        </div>
        <div>
          <div className={styles.consent}>
            <label className={styles.check}>
              <input
                id="quote-dataConsent"
                type="checkbox"
                name="dataConsent"
                defaultChecked={value("dataConsent") === "on"}
                aria-invalid={invalid("dataConsent")}
                aria-describedby={describedBy("dataConsent")}
              />
              Autorizo el tratamiento de mis datos personales para responder mi solicitud de
              cotización, según la Política de privacidad.
            </label>
            <a
              className={styles.read}
              href={routes.privacy()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Leer la Política de privacidad (se abre en otra pestaña)"
            >
              Leer
            </a>
          </div>
          {error("dataConsent")}
        </div>
      </div>
      {/* Campo trampa: una persona no lo ve ni lo alcanza; un robot que llena todo queda descartado. */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="quote-trap">Deja este campo vacío</label>
        {/* También el campo mide 1 px: si no, su ancho se saldría de la pantalla en celular. */}
        <input
          id="quote-trap"
          name={QUOTE_TRAP_FIELD}
          className="sr-only"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      {state.status === "failed" && (
        <p className={styles.error} role="alert">
          <AlertIcon />
          {QUOTE_FAILED_MESSAGE}
        </p>
      )}
      <button type="submit" className={buttonClass({ size: "lg", block: true })} disabled={pending}>
        {pending ? "Enviando…" : "Enviar solicitud"}
      </button>
    </form>
  );
}
