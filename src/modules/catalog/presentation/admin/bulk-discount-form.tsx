"use client";

import type { Route } from "next";
import { useActionState, useState } from "react";

import { addDays, calendarDate, formatCop } from "@/shared/kernel";
import { buttonClass, ButtonLink } from "@/shared/ui/button";

import type { AdminCategoryDto, AdminProductSummaryDto } from "../../application";
// Directo de los archivos, no del índice: el navegador solo necesita el filtro y la vista previa.
import { filterAdminProducts } from "../../application/admin-product-query";
import { previewPromotion } from "../../application/use-cases/preview-promotion";
import { displayName } from "../display-name";

import styles from "./admin.module.css";
import { ADMIN_FIELDS, toDiscountInput } from "./admin-form-data";
import { FormFeedback } from "./admin-form-parts";
import { type BulkAction, type BulkState, IDLE_BULK_STATE } from "./admin-form-state";
import {
  ADMIN_FAILED_MESSAGE,
  adminProductErrorMessage,
  bulkErrorMessage,
  bulkSkipMessage,
} from "./admin-messages";
import listStyles from "./admin-product-list.module.css";
import { type DiscountDraft, DiscountFields } from "./discount-fields";

type TargetKind = "category" | "selection";

function resultText(state: BulkState): string | null {
  if (state.status !== "done" || state.result === null) return null;
  const { changed } = state.result;
  const products = changed === 1 ? "1 producto" : `${changed} productos`;
  if (changed === 0) return "No cambió ningún producto.";
  return state.operation === "remove"
    ? `Se quitó la oferta de ${products}.`
    : `Descuento aplicado a ${products}.`;
}

function errorText(state: BulkState): string | null {
  if (state.status === "failed") return ADMIN_FAILED_MESSAGE;
  return state.status === "rejected" && state.error !== null ? bulkErrorMessage(state.error) : null;
}

/**
 * Descuento a varios productos a la vez (A13): a toda una categoría (sin los ocultos) o a los que se
 * elijan, con la vista previa de cada precio antes de aplicar. También quita las ofertas de los mismos
 * productos. El servidor guarda todos los cambios juntos y dice cuáles omitió y por qué.
 */
export function BulkDiscountForm({
  products,
  categories,
  today,
  action,
  listHref,
}: {
  products: readonly AdminProductSummaryDto[];
  categories: readonly AdminCategoryDto[];
  today: string;
  action: BulkAction;
  listHref: Route;
}) {
  const [state, formAction, pending] = useActionState(action, IDLE_BULK_STATE);
  const [target, setTarget] = useState<TargetKind>("category");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<DiscountDraft>({
    kind: "percentage",
    value: "10",
    startsOn: "",
    endsOn: addDays(calendarDate(today), 7),
  });

  const targets =
    target === "category"
      ? products.filter((item) => item.category.id === categoryId && item.status !== "hidden")
      : products.filter((item) => selected.has(item.id));
  const discount = toDiscountInput(draft.kind, draft.value);
  const period = { startsOn: draft.startsOn === "" ? null : draft.startsOn, endsOn: draft.endsOn };
  const previews = targets.map((item) => ({
    item,
    preview: previewPromotion(item.price, discount, period, today),
  }));
  const applicable = previews.filter(({ preview }) => preview.ok).length;
  const listed = filterAdminProducts(products, { search });
  const hiddenSelected = [...selected].filter((id) => !listed.some((item) => item.id === id));
  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };
  const result = resultText(state);
  const skipped = state.status === "done" ? (state.result?.skipped ?? []) : [];

  return (
    <form action={formAction} className={styles.page} noValidate>
      <section className={styles.section} aria-labelledby="bulk-target-title">
        <h2 id="bulk-target-title">Productos</h2>
        <fieldset className={styles.field}>
          <legend>¿A cuáles?</legend>
          <div className={styles.choices}>
            {(
              [
                ["category", "Toda una categoría"],
                ["selection", "Los que elija"],
              ] as const
            ).map(([kind, label]) => (
              <label key={kind} className={styles.choice}>
                <input
                  type="radio"
                  name={ADMIN_FIELDS.target}
                  value={kind}
                  checked={target === kind}
                  onChange={() => setTarget(kind)}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {target === "category" ? (
          <div className={styles.field}>
            <label className={styles.label} htmlFor="bulk-category">
              Categoría
            </label>
            <select
              id="bulk-category"
              className={`${styles.input} ${styles.select}`}
              name={ADMIN_FIELDS.categoryId}
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              aria-describedby="bulk-category-hint"
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <p className={styles.hint} id="bulk-category-hint">
              El descuento se aplica a los productos visibles de la categoría. Quitar las ofertas
              también las quita de los ocultos.
            </p>
          </div>
        ) : (
          <div className={styles.form}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="bulk-search">
                Buscar por nombre o referencia
              </label>
              <input
                id="bulk-search"
                className={styles.input}
                type="search"
                autoComplete="off"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <fieldset className={styles.field}>
              <legend>
                Elegidos: {selected.size} {selected.size === 1 ? "producto" : "productos"}
              </legend>
              {listed.map((item) => (
                <label key={item.id} className={styles.check}>
                  <input
                    type="checkbox"
                    name={ADMIN_FIELDS.productIds}
                    value={item.id}
                    checked={selected.has(item.id)}
                    onChange={() => toggle(item.id)}
                  />
                  <span>
                    {displayName(item.name)}{" "}
                    <span className={styles.optional}>
                      · Ref. {item.reference} · {formatCop(item.price)}
                    </span>
                  </span>
                </label>
              ))}
              {/* Los elegidos que la búsqueda dejó fuera de la vista también se envían. */}
              {hiddenSelected.map((id) => (
                <input key={id} type="hidden" name={ADMIN_FIELDS.productIds} value={id} />
              ))}
            </fieldset>
          </div>
        )}
      </section>

      <section className={styles.section} aria-labelledby="bulk-discount-title">
        <h2 id="bulk-discount-title">Descuento</h2>
        <DiscountFields draft={draft} onChange={setDraft} today={today} idPrefix="bulk" />
        <p className={styles.hint}>Reemplaza las ofertas que ya tengan esos productos.</p>
      </section>

      <section className={`${styles.section} ${styles.wide}`} aria-labelledby="bulk-preview-title">
        <h2 id="bulk-preview-title">Vista previa</h2>
        <p className={styles.text} aria-live="polite">
          {targets.length === 0
            ? "Todavía no hay productos para cambiar."
            : `El descuento se aplicará a ${applicable} de ${targets.length} ${targets.length === 1 ? "producto" : "productos"}.`}
        </p>
        {previews.length > 0 && (
          <ul className={listStyles.rows}>
            {previews.map(({ item, preview }) => (
              <li key={item.id} className={styles.status}>
                <span>
                  <strong>{displayName(item.name)}</strong> · Ref. {item.reference}
                </span>
                {preview.ok ? (
                  <span className={styles.money}>
                    <s>{formatCop(preview.value.regularPrice)}</s> →{" "}
                    <strong>{formatCop(preview.value.price)}</strong> (-
                    {preview.value.discountPercent} %)
                  </span>
                ) : (
                  <span className={styles.error}>
                    No se aplicará: {adminProductErrorMessage(preview.error)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className={`${styles.actions} ${styles.wide}`}>
        <button
          type="submit"
          name={ADMIN_FIELDS.operation}
          value="apply"
          className={buttonClass({ size: "lg" })}
          disabled={pending}
        >
          {pending ? "Guardando…" : "Aplicar descuento"}
        </button>
        <button
          type="submit"
          name={ADMIN_FIELDS.operation}
          value="remove"
          className={buttonClass({ variant: "outline", size: "lg" })}
          disabled={pending}
        >
          Quitar las ofertas
        </button>
        <ButtonLink href={listHref} variant="outline" size="lg">
          Volver a productos
        </ButtonLink>
      </div>
      <div className={styles.wide}>
        <FormFeedback error={errorText(state)} saved={result} />
        {skipped.length > 0 && (
          <ul className={styles.form}>
            {skipped.map((skip) => (
              <li key={skip.id} className={styles.text}>
                {skip.reference === null ? skip.id : `Ref. ${skip.reference} (${skip.name})`}:{" "}
                {bulkSkipMessage(skip.reason)}.
              </li>
            ))}
          </ul>
        )}
      </div>
    </form>
  );
}
