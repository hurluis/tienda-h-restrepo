"use client";

import { useActionState } from "react";

import { buttonClass } from "@/shared/ui/button";

import styles from "./admin.module.css";
import { FormFeedback } from "./admin-form-parts";
import { VARIANT_FIELDS as F } from "./variant-form-data";
import { IDLE_VARIANT_STATE, type VariantAction, variantErrorMessage } from "./variant-form-state";

export function useVariantForm(action: VariantAction) {
  const [state, formAction, pending] = useActionState(action, IDLE_VARIANT_STATE);
  const error =
    state.status === "failed"
      ? "No pudimos guardar los cambios. Inténtalo de nuevo; lo escrito se conserva."
      : state.error === null
        ? null
        : variantErrorMessage(state.error);
  return {
    formAction,
    pending,
    feedback: (
      <FormFeedback error={error} saved={state.status === "saved" ? "Cambios guardados." : null} />
    ),
  };
}

export function VariantOptionFields({
  dimensions,
  values = {},
  prefix,
  labelPrefix = "",
}: {
  dimensions: readonly string[];
  values?: Readonly<Record<string, string>>;
  prefix: string;
  labelPrefix?: string;
}) {
  return dimensions.map((dimension, index) => (
    <div className={styles.field} key={`${dimension}-${index}`}>
      <input type="hidden" name={F.dimension} value={dimension} />
      <label className={styles.label} htmlFor={`${prefix}-option-${index}`}>
        {labelPrefix}
        {dimension}
      </label>
      <input
        id={`${prefix}-option-${index}`}
        className={styles.input}
        name={F.option(index)}
        defaultValue={values[dimension] ?? ""}
        maxLength={40}
        required
      />
    </div>
  ));
}

export function VariantSubmit({ pending, children }: { pending: boolean; children: string }) {
  return (
    <button type="submit" className={buttonClass()} disabled={pending}>
      {pending ? "Guardando…" : children}
    </button>
  );
}
