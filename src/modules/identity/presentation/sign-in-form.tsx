"use client";

import { type SVGProps, useActionState, useEffect, useRef, useState } from "react";

import { buttonClass } from "@/shared/ui/button";
import { AlertIcon } from "@/shared/ui/icons";

import { EMAIL_MAX_LENGTH, PASSWORD_MAX_LENGTH } from "../domain";

import { signInErrorMessage } from "./sign-in-error-message";
import styles from "./sign-in-form.module.css";
import { IDLE_SIGN_IN_STATE, type SignInFormAction } from "./sign-in-form-state";

const ERROR_ID = "sign-in-error";

/**
 * Tarjeta de ingreso al panel (prototipo aprobado, en claro). Envía `email` y `password` a la Server
 * Action que recibe; el servidor verifica, abre la sesión y redirige. Tras un intento fallido conserva el
 * correo, anuncia el motivo y deja el foco en la contraseña para volver a escribirla.
 */
export function SignInForm({ action }: { action: SignInFormAction }) {
  const [state, formAction, pending] = useActionState(action, IDLE_SIGN_IN_STATE);
  const [visible, setVisible] = useState(false);
  const password = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (state.error !== null) password.current?.focus();
  }, [state]);

  // Mientras se verifica no se muestra el error anterior: al volver, el aviso se anuncia de nuevo
  // aunque el texto sea el mismo.
  const error = pending ? null : state.error;
  const describedBy = error === null ? undefined : ERROR_ID;
  return (
    <section className={styles.card} aria-labelledby="sign-in-title">
      <h1 id="sign-in-title">Panel de administración</h1>
      <p className={styles.intro}>Acceso solo para el dueño y el desarrollador.</p>
      {/* Al enviar, la contraseña vuelve a ocultarse para que el navegador no la guarde como texto. */}
      <form action={formAction} className={styles.form} onSubmit={() => setVisible(false)}>
        <div className={styles.field}>
          <label htmlFor="sign-in-email">Correo</label>
          <input
            id="sign-in-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={EMAIL_MAX_LENGTH}
            defaultValue={state.email}
            aria-describedby={describedBy}
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="sign-in-password">Contraseña</label>
          <div className={styles.password}>
            <input
              ref={password}
              id="sign-in-password"
              name="password"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              autoCapitalize="none"
              spellCheck={false}
              required
              maxLength={PASSWORD_MAX_LENGTH}
              aria-describedby={describedBy}
            />
            <button
              type="button"
              className={styles.reveal}
              aria-label="Mostrar contraseña"
              aria-pressed={visible}
              aria-controls="sign-in-password"
              onClick={() => setVisible((shown) => !shown)}
            >
              {visible ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </div>
        {error !== null && (
          <p className={styles.error} id={ERROR_ID} role="alert">
            <AlertIcon />
            {signInErrorMessage(error)}
          </p>
        )}
        <button
          type="submit"
          className={buttonClass({ size: "lg", block: true })}
          disabled={pending}
        >
          {pending ? "Ingresando…" : "Ingresar"}
        </button>
      </form>
      <p className={styles.note}>
        Por seguridad, el acceso se bloquea por un tiempo tras 5 intentos fallidos.
      </p>
    </section>
  );
}

const stroke = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
} as const;

const EyeIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} {...props}>
    <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="2.8" />
  </svg>
);

const EyeOffIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} {...props}>
    <path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3 3.6M6.4 7.6C3.9 9.3 2.5 12 2.5 12S6 18 12 18a9 9 0 0 0 3.7-.8" />
  </svg>
);
