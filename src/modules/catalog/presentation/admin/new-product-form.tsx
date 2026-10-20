"use client";

import type { Route } from "next";
import { useActionState, useState } from "react";

import { buttonClass, ButtonLink } from "@/shared/ui/button";

import type { AdminCategoryDto, ImageInput } from "../../application";
import type { ProductCondition } from "../../domain";

import styles from "./admin.module.css";
import { ADMIN_FIELDS } from "./admin-form-data";
import { describedBy, FieldError, FormFeedback, useFocusFirstInvalid } from "./admin-form-parts";
import {
  IDLE_NEW_PRODUCT_STATE,
  type NewProductAction,
  type PhotoUploadAction,
} from "./admin-form-state";
import { ADMIN_FAILED_MESSAGE, type AdminField, adminFieldErrors } from "./admin-messages";
import { PhotoManager } from "./photo-manager";
import { ConditionFields } from "./product-editor-sections";

const FIELDS: readonly AdminField[] = ["name", "price", "categoryId", "images", "reference"];

const fieldId = (field: AdminField) => `new-${field}`;

/**
 * Producto nuevo sin complejidad (A2): solo nombre, precio, categoría y una foto son obligatorios; la
 * condición es "Nuevo" por defecto y la referencia se genera si se deja vacía. Si sale bien, la Server
 * Action lleva al editor del producto creado; si no, lo escrito se conserva.
 */
export function NewProductForm({
  categories,
  action,
  uploadPhotoAction,
  cancelHref,
}: {
  categories: readonly AdminCategoryDto[];
  action: NewProductAction;
  uploadPhotoAction: PhotoUploadAction;
  cancelHref: Route;
}) {
  const [state, formAction, pending] = useActionState(action, IDLE_NEW_PRODUCT_STATE);
  const [draft, setDraft] = useState({
    name: "",
    price: "",
    // Sin categoría por defecto: es obligatoria (A2) y la elige quien crea el producto.
    categoryId: "",
    reference: "",
    description: "",
  });
  const [condition, setCondition] = useState<{ condition: ProductCondition; notes: string }>({
    condition: "new",
    notes: "",
  });
  const [images, setImages] = useState<readonly ImageInput[]>([]);
  const errors =
    state.status === "rejected"
      ? adminFieldErrors(state.error, FIELDS)
      : { fields: {}, general: state.status === "failed" ? ADMIN_FAILED_MESSAGE : null };
  const { fields } = errors;
  useFocusFirstInvalid(state, fields, FIELDS, fieldId);

  const set = (patch: Partial<typeof draft>) => setDraft({ ...draft, ...patch });
  const invalid = (field: AdminField) => ({
    "aria-invalid": fields[field] !== undefined,
    "aria-describedby": describedBy(fields[field] !== undefined && `${fieldId(field)}-error`),
  });

  return (
    <form action={formAction} className={styles.page} noValidate>
      <section className={styles.section} aria-labelledby="new-basic-title">
        <h2 id="new-basic-title">
          Datos básicos <span className={styles.tag}>Obligatorios</span>
        </h2>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={fieldId("name")}>
            Nombre
          </label>
          <input
            id={fieldId("name")}
            className={styles.input}
            name={ADMIN_FIELDS.name}
            maxLength={120}
            value={draft.name}
            onChange={(event) => set({ name: event.target.value })}
            {...invalid("name")}
          />
          <FieldError id={`${fieldId("name")}-error`} message={fields.name} />
        </div>
        <div className={styles.pair}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor={fieldId("price")}>
              Precio (COP, IVA incluido)
            </label>
            <input
              id={fieldId("price")}
              className={`${styles.input} ${styles.money}`}
              name={ADMIN_FIELDS.price}
              inputMode="numeric"
              autoComplete="off"
              value={draft.price}
              onChange={(event) => set({ price: event.target.value })}
              {...invalid("price")}
            />
            <FieldError id={`${fieldId("price")}-error`} message={fields.price} />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor={fieldId("categoryId")}>
              Categoría
            </label>
            <select
              id={fieldId("categoryId")}
              className={`${styles.input} ${styles.select}`}
              name={ADMIN_FIELDS.categoryId}
              value={draft.categoryId}
              onChange={(event) => set({ categoryId: event.target.value })}
              {...invalid("categoryId")}
            >
              <option value="" disabled>
                Elige una categoría
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <FieldError id={`${fieldId("categoryId")}-error`} message={fields.categoryId} />
          </div>
        </div>
        <PhotoManager
          images={images}
          onChange={setImages}
          uploadAction={uploadPhotoAction}
          inputId={fieldId("images")}
          error={fields.images}
        />
      </section>

      <section className={styles.section} aria-labelledby="new-condition-title">
        <h2 id="new-condition-title">Condición</h2>
        <ConditionFields
          idPrefix="new"
          condition={condition.condition}
          notes={condition.notes}
          onChange={setCondition}
        />
      </section>

      <section className={styles.section} aria-labelledby="new-details-title">
        <h2 id="new-details-title">
          Detalles <span className={styles.tag}>Opcionales</span>
        </h2>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={fieldId("reference")}>
            Referencia
          </label>
          <input
            id={fieldId("reference")}
            className={styles.input}
            name={ADMIN_FIELDS.reference}
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={32}
            placeholder="Se genera sola si la dejas vacía"
            value={draft.reference}
            onChange={(event) => set({ reference: event.target.value })}
            {...invalid("reference")}
          />
          <FieldError id={`${fieldId("reference")}-error`} message={fields.reference} />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="new-description">
            Descripción
          </label>
          <textarea
            id="new-description"
            className={`${styles.input} ${styles.textarea}`}
            name={ADMIN_FIELDS.description}
            value={draft.description}
            onChange={(event) => set({ description: event.target.value })}
          />
        </div>
        <p className={styles.hint}>
          Puntos clave, especificaciones, oferta, destacado y financiamiento se agregan después, en
          el editor del producto.
        </p>
      </section>

      <div className={`${styles.actions} ${styles.wide}`}>
        <button type="submit" className={buttonClass({ size: "lg" })} disabled={pending}>
          {pending ? "Creando…" : "Crear producto"}
        </button>
        <ButtonLink href={cancelHref} variant="outline" size="lg">
          Cancelar
        </ButtonLink>
      </div>
      <div className={styles.wide}>
        <FormFeedback error={errors.general} />
      </div>
    </form>
  );
}
