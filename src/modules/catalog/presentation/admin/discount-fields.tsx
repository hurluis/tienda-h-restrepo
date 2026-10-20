"use client";

import { formatCop, formatLongDate, parseCalendarDate } from "@/shared/kernel";
import { AlertIcon } from "@/shared/ui/icons";

import type { AdminPromotionDto } from "../../application";
// Directo del archivo, no del índice: el navegador solo necesita la vista previa.
import { previewPromotion } from "../../application/use-cases/preview-promotion";

import styles from "./admin.module.css";
import { ADMIN_FIELDS, type DiscountKind, toDiscountInput } from "./admin-form-data";
import { describedBy, FieldError } from "./admin-form-parts";
import { adminProductErrorMessage } from "./admin-messages";

/** Lo que se escribe para una oferta: tipo, valor y fechas tal como están en los campos. */
export interface DiscountDraft {
  readonly kind: DiscountKind;
  readonly value: string;
  readonly startsOn: string;
  readonly endsOn: string;
}

export const EMPTY_DISCOUNT_DRAFT: DiscountDraft = {
  kind: "percentage",
  value: "",
  startsOn: "",
  endsOn: "",
};

/** Una oferta guardada se muestra como precio final: guardarla otra vez no cambia nada. */
export const draftFromPromotion = (promotion: AdminPromotionDto | null): DiscountDraft =>
  promotion === null || promotion.status === "ended"
    ? EMPTY_DISCOUNT_DRAFT
    : {
        kind: "final_price",
        value: String(promotion.price),
        startsOn: promotion.startsOn ?? "",
        endsOn: promotion.endsOn,
      };

const longDate = (value: string): string => {
  const parsed = parseCalendarDate(value);
  return parsed.ok ? formatLongDate(parsed.value) : value;
};

/** Tipo de descuento, valor y fechas de una oferta (A10, A13). Los nombres son los que lee el servidor. */
export function DiscountFields({
  draft,
  onChange,
  today,
  idPrefix,
  errors = {},
}: {
  draft: DiscountDraft;
  onChange: (draft: DiscountDraft) => void;
  today: string;
  idPrefix: string;
  errors?: { readonly value?: string; readonly startsOn?: string; readonly endsOn?: string };
}) {
  const set = (patch: Partial<DiscountDraft>) => onChange({ ...draft, ...patch });
  const ids = {
    value: `${idPrefix}-value`,
    endsOn: `${idPrefix}-ends`,
    startsOn: `${idPrefix}-starts`,
  };
  return (
    <>
      <fieldset className={styles.field}>
        <legend>Tipo de descuento</legend>
        <div className={styles.choices}>
          {(
            [
              ["percentage", "Porcentaje"],
              ["final_price", "Precio final"],
            ] as const
          ).map(([kind, label]) => (
            <label key={kind} className={styles.choice}>
              <input
                type="radio"
                name={ADMIN_FIELDS.discountKind}
                value={kind}
                checked={draft.kind === kind}
                onChange={() => set({ kind, value: "" })}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className={styles.field}>
        <label className={styles.label} htmlFor={ids.value}>
          {draft.kind === "percentage" ? "Descuento (%)" : "Precio con oferta (COP)"}
        </label>
        <input
          id={ids.value}
          className={`${styles.input} ${styles.money}`}
          name={ADMIN_FIELDS.discountValue}
          inputMode="numeric"
          autoComplete="off"
          value={draft.value}
          onChange={(event) => set({ value: event.target.value })}
          aria-invalid={errors.value !== undefined}
          aria-describedby={describedBy(errors.value !== undefined && `${ids.value}-error`)}
        />
        <FieldError id={`${ids.value}-error`} message={errors.value} />
      </div>
      <div className={styles.pair}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={ids.endsOn}>
            Hasta el
          </label>
          <input
            id={ids.endsOn}
            className={styles.input}
            type="date"
            name={ADMIN_FIELDS.endsOn}
            min={today}
            value={draft.endsOn}
            onChange={(event) => set({ endsOn: event.target.value })}
            aria-invalid={errors.endsOn !== undefined}
            aria-describedby={describedBy(errors.endsOn !== undefined && `${ids.endsOn}-error`)}
          />
          <FieldError id={`${ids.endsOn}-error`} message={errors.endsOn} />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={ids.startsOn}>
            Desde el <span className={styles.optional}>(opcional)</span>
          </label>
          <input
            id={ids.startsOn}
            className={styles.input}
            type="date"
            name={ADMIN_FIELDS.startsOn}
            value={draft.startsOn}
            onChange={(event) => set({ startsOn: event.target.value })}
            aria-invalid={errors.startsOn !== undefined}
            aria-describedby={describedBy(errors.startsOn !== undefined && `${ids.startsOn}-error`)}
          />
          <FieldError id={`${ids.startsOn}-error`} message={errors.startsOn} />
        </div>
      </div>
    </>
  );
}

/**
 * Vista previa en vivo (A10): el precio que verá el cliente, calculado con la misma función que guarda
 * (ADR-0014 punto 3), así que coincide con lo que se cobra.
 */
export function PromotionPreview({
  regularPrice,
  draft,
  today,
}: {
  regularPrice: number;
  draft: DiscountDraft;
  today: string;
}) {
  const empty = draft.value.trim() === "" || draft.endsOn === "";
  const result = empty
    ? null
    : previewPromotion(
        regularPrice,
        toDiscountInput(draft.kind, draft.value),
        { startsOn: draft.startsOn === "" ? null : draft.startsOn, endsOn: draft.endsOn },
        today,
      );
  return (
    <div className={styles.preview} aria-live="polite">
      {result === null ? (
        <p>Escribe el descuento y la fecha de fin para ver el precio que verá el cliente.</p>
      ) : !result.ok ? (
        <p className={styles.error}>
          <AlertIcon />
          {adminProductErrorMessage(result.error)}
        </p>
      ) : (
        <>
          <p>Así se verá en la tienda:</p>
          <p className={styles.previewPrice}>{formatCop(result.value.price)}</p>
          <p>
            <s>{formatCop(result.value.regularPrice)}</s> · -{result.value.discountPercent} % ·{" "}
            <span className={styles.previewSavings}>Ahorras {formatCop(result.value.savings)}</span>
          </p>
          <p>
            {draft.startsOn > today
              ? `Empieza el ${longDate(draft.startsOn)} y termina`
              : "Termina"}{" "}
            el {longDate(draft.endsOn)} al final del día (hora de Colombia).
          </p>
        </>
      )}
    </div>
  );
}
