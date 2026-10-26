"use client";

import { useActionState } from "react";

import { calendarDate, formatCop, formatLongDate } from "@/shared/kernel";
import { buttonClass } from "@/shared/ui/button";

import type {
  AdminCategoryDto,
  AdminProductChangeKind,
  AdminProductDto,
  ImageInput,
} from "../../application";
import {
  CONDITION_LABELS,
  PRODUCT_CONDITIONS,
  PRODUCT_STATUSES,
  type ProductCondition,
  type ProductStatus,
} from "../../domain";

import styles from "./admin.module.css";
import { ADMIN_FIELDS, formatSpecifications } from "./admin-form-data";
import {
  describedBy,
  FieldError,
  FormFeedback,
  useFocusFirstInvalid,
  useServerDraft,
} from "./admin-form-parts";
import {
  IDLE_PRODUCT_CHANGE_STATE,
  type PhotoUploadAction,
  type ProductChangeAction,
} from "./admin-form-state";
import {
  ADMIN_FAILED_MESSAGE,
  type AdminField,
  adminFieldErrors,
  isOfferConflict,
} from "./admin-messages";
import { DiscountFields, draftFromPromotion, PromotionPreview } from "./discount-fields";
import { PhotoManager } from "./photo-manager";

/*
 * Secciones del editor de producto. Cada una es un formulario con su propio guardado y su propio
 * mensaje: el cambio que envía es uno de los de `changeAdminProduct`.
 */

const SAVED = "Cambios guardados.";

/** Ancla de la sección de oferta: la lista enlaza aquí desde "Oferta" y "Ajustar la oferta". */
export const PROMOTION_ANCHOR = "oferta";

const long = (date: string) => formatLongDate(calendarDate(date));

function Hidden({ name, value }: { name: string; value: string }) {
  return <input type="hidden" name={name} value={value} />;
}

export function ChangeFields({
  productId,
  change,
}: {
  productId: string;
  change: AdminProductChangeKind;
}) {
  return (
    <>
      <Hidden name={ADMIN_FIELDS.productId} value={productId} />
      <Hidden name={ADMIN_FIELDS.change} value={change} />
    </>
  );
}

/** Estado de una sección: errores por campo (los que muestra), el general y si se guardó. */
export function useChange(changeAction: ProductChangeAction, shown: readonly AdminField[]) {
  const [state, formAction, pending] = useActionState(changeAction, IDLE_PRODUCT_CHANGE_STATE);
  const errors =
    state.status === "rejected"
      ? adminFieldErrors(state.error, shown)
      : { fields: {}, general: state.status === "failed" ? ADMIN_FAILED_MESSAGE : null };
  return {
    state,
    formAction,
    pending,
    fields: errors.fields,
    feedback: (
      <FormFeedback error={errors.general} saved={state.status === "saved" ? SAVED : null} />
    ),
  };
}

export interface SectionProps {
  readonly product: AdminProductDto;
  readonly changeAction: ProductChangeAction;
}

/** Precio normal (A1). Si el precio nuevo choca con la oferta, ofrece quitarla o ajustarla (ADR-0014). */
export function PriceSection({ product, changeAction }: SectionProps) {
  const { state, formAction, pending, fields, feedback } = useChange(changeAction, ["price"]);
  const [price, setPrice] = useServerDraft(() => String(product.price), String(product.price));
  const conflict = state.status === "rejected" && isOfferConflict(state.error);
  return (
    <section className={styles.section} aria-labelledby="editor-price-title">
      <h2 id="editor-price-title">Precio</h2>
      <form action={formAction} className={styles.form} noValidate>
        <ChangeFields productId={product.id} change="price" />
        <div className={styles.field}>
          <label className={styles.label} htmlFor="editor-price">
            Precio normal (COP, IVA incluido)
          </label>
          <input
            id="editor-price"
            className={`${styles.input} ${styles.money}`}
            name={ADMIN_FIELDS.price}
            inputMode="numeric"
            autoComplete="off"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            aria-invalid={fields.price !== undefined}
            aria-describedby={describedBy(fields.price !== undefined && "editor-price-error")}
          />
          <FieldError id="editor-price-error" message={fields.price} />
        </div>
        {product.currentPrice < product.price && (
          <p className={styles.text}>
            Hoy se cobra {formatCop(product.currentPrice)} por la oferta vigente.
          </p>
        )}
        <div className={styles.actions}>
          <button type="submit" className={buttonClass()} disabled={pending}>
            {pending ? "Guardando…" : "Guardar precio"}
          </button>
          {conflict && (
            <>
              <button
                type="submit"
                name={ADMIN_FIELDS.removePromotion}
                value="on"
                className={buttonClass({ variant: "outline" })}
                disabled={pending}
              >
                Guardar y quitar la oferta
              </button>
              <a className={styles.link} href={`#${PROMOTION_ANCHOR}`}>
                Ajustar la oferta
              </a>
            </>
          )}
        </div>
        {feedback}
      </form>
    </section>
  );
}

const STATUS_LABELS: Record<ProductStatus, string> = {
  available: "Disponible",
  sold_out: "Agotado",
  hidden: "Oculto",
};

/** Disponible, agotado u oculto (A3, A4): un toque guarda. */
export function StatusSection({ product, changeAction }: SectionProps) {
  const { formAction, pending, feedback } = useChange(changeAction, []);
  return (
    <section className={styles.section} aria-labelledby="editor-status-title">
      <h2 id="editor-status-title">Estado en la tienda</h2>
      <form action={formAction} className={styles.form}>
        <ChangeFields productId={product.id} change="status" />
        <div className={styles.choices} role="group" aria-labelledby="editor-status-title">
          {PRODUCT_STATUSES.map((status) => {
            const current = product.status === status;
            return (
              <button
                key={status}
                type={current ? "button" : "submit"}
                name={ADMIN_FIELDS.status}
                value={status}
                className={styles.choice}
                aria-pressed={current}
                disabled={pending && !current}
              >
                {STATUS_LABELS[status]}
              </button>
            );
          })}
        </div>
        <p className={styles.hint}>
          Agotado: se ve en la tienda, pero no se puede pedir. Oculto: no aparece en la tienda.
        </p>
        {feedback}
      </form>
    </section>
  );
}

/** Nuevo, reacondicionada o importada de segunda, y el estado del equipo (A6). */
export function ConditionSection({ product, changeAction }: SectionProps) {
  const { formAction, pending, feedback } = useChange(changeAction, []);
  const [draft, setDraft] = useServerDraft(
    () => ({ condition: product.condition, notes: product.conditionNotes }),
    `${product.condition}|${product.conditionNotes}`,
  );
  return (
    <section className={styles.section} aria-labelledby="editor-condition-title">
      <h2 id="editor-condition-title">Condición</h2>
      <form action={formAction} className={styles.form}>
        <ChangeFields productId={product.id} change="condition" />
        <ConditionFields
          idPrefix="editor"
          condition={draft.condition}
          notes={draft.notes}
          onChange={setDraft}
        />
        <div className={styles.actions}>
          <button type="submit" className={buttonClass()} disabled={pending}>
            {pending ? "Guardando…" : "Guardar condición"}
          </button>
        </div>
        {feedback}
      </form>
    </section>
  );
}

/** Radios de condición y, si no es nuevo, el estado del equipo. También los usa el formulario de crear. */
export function ConditionFields({
  idPrefix,
  condition,
  notes,
  onChange,
}: {
  idPrefix: string;
  condition: ProductCondition;
  notes: string;
  onChange: (value: { condition: ProductCondition; notes: string }) => void;
}) {
  return (
    <>
      <fieldset className={styles.field}>
        <legend>Condición del equipo</legend>
        <div className={styles.choices}>
          {PRODUCT_CONDITIONS.map((option) => (
            <label key={option} className={styles.choice}>
              <input
                type="radio"
                name={ADMIN_FIELDS.condition}
                value={option}
                checked={condition === option}
                onChange={() => onChange({ condition: option, notes })}
              />
              {CONDITION_LABELS[option]}
            </label>
          ))}
        </div>
      </fieldset>
      {condition !== "new" && (
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${idPrefix}-condition-notes`}>
            Estado del equipo <span className={styles.optional}>(opcional)</span>
          </label>
          <textarea
            id={`${idPrefix}-condition-notes`}
            className={`${styles.input} ${styles.textarea}`}
            name={ADMIN_FIELDS.conditionNotes}
            maxLength={600}
            value={notes}
            onChange={(event) => onChange({ condition, notes: event.target.value })}
            aria-describedby={`${idPrefix}-condition-notes-hint`}
          />
          <p className={styles.hint} id={`${idPrefix}-condition-notes-hint`}>
            Contador de páginas, piezas cambiadas, detalles estéticos. Se muestra en la ficha.
          </p>
        </div>
      )}
    </>
  );
}

/** Destacar o quitar el destacado con un solo botón, con fecha de fin opcional (A9). */
export function FeaturedSection({
  product,
  changeAction,
  today,
}: SectionProps & { readonly today: string }) {
  const { formAction, pending, fields, feedback } = useChange(changeAction, ["until", "featured"]);
  const { featured } = product;
  const current = featured !== null && !featured.ended;
  const [until, setUntil] = useServerDraft(
    () => (current ? (featured.until ?? "") : ""),
    JSON.stringify(featured),
  );
  const canFeature = current || product.status === "available";
  const error = fields.until ?? fields.featured;
  return (
    <section className={styles.section} aria-labelledby="editor-featured-title">
      <h2 id="editor-featured-title">Destacado en el inicio</h2>
      <div className={styles.status}>
        {!current ? (
          <p>
            {featured !== null && featured.ended && featured.until !== null
              ? `El destacado terminó el ${long(featured.until)}.`
              : "No está destacado."}
          </p>
        ) : (
          <p>
            <strong>Destacado desde el {long(featured.since)}</strong>
            {featured.until === null ? ", sin fecha de fin." : ` hasta el ${long(featured.until)}.`}
            {!featured.onHome && " No se ve en el inicio mientras no esté disponible."}
          </p>
        )}
      </div>
      <form action={formAction} className={styles.form} noValidate>
        <ChangeFields productId={product.id} change="feature" />
        <div className={styles.field}>
          <label className={styles.label} htmlFor="editor-featured-until">
            Hasta el <span className={styles.optional}>(opcional)</span>
          </label>
          <input
            id="editor-featured-until"
            className={styles.input}
            type="date"
            name={ADMIN_FIELDS.featuredUntil}
            min={today}
            value={until}
            onChange={(event) => setUntil(event.target.value)}
            aria-invalid={error !== undefined}
            aria-describedby={describedBy(
              "editor-featured-hint",
              error !== undefined && "editor-featured-error",
            )}
          />
          <FieldError id="editor-featured-error" message={error} />
          <p className={styles.hint} id="editor-featured-hint">
            {canFeature
              ? "Se ve a pantalla grande al inicio de la tienda. Si hay varios, se muestra el último que se destacó."
              : "Solo se puede destacar un producto disponible."}
          </p>
        </div>
        <div className={styles.actions}>
          <button type="submit" className={buttonClass()} disabled={pending || !canFeature}>
            {current ? "Cambiar la fecha" : "Destacar"}
          </button>
        </div>
      </form>
      {current && (
        <form action={formAction}>
          <ChangeFields productId={product.id} change="unfeature" />
          <button type="submit" className={buttonClass({ variant: "outline" })} disabled={pending}>
            Quitar destacado
          </button>
        </form>
      )}
      {feedback}
    </section>
  );
}

/** Oferta por porcentaje o precio final, con vista previa en vivo (A10); quitarla en cualquier momento (A12). */
export function PromotionSection({
  product,
  changeAction,
  today,
}: SectionProps & { readonly today: string }) {
  const { formAction, pending, fields, feedback } = useChange(changeAction, ["startsOn", "endsOn"]);
  const { promotion } = product;
  const [draft, setDraft] = useServerDraft(
    () => draftFromPromotion(promotion),
    `${product.price}|${JSON.stringify(promotion)}`,
  );
  return (
    <section
      id={PROMOTION_ANCHOR}
      className={styles.section}
      aria-labelledby="editor-promotion-title"
    >
      <h2 id="editor-promotion-title">Oferta</h2>
      {promotion !== null && (
        <div className={styles.status}>
          {promotion.status === "ended" ? (
            <p>La última oferta terminó el {long(promotion.endsOn)}.</p>
          ) : (
            <p>
              <strong>
                {promotion.status === "active" ? "Oferta vigente" : "Oferta programada"}:{" "}
                {formatCop(promotion.price)} (-{promotion.discountPercent} %)
              </strong>
              {promotion.startsOn !== null && promotion.status === "scheduled"
                ? ` desde el ${long(promotion.startsOn)}`
                : ""}{" "}
              hasta el {long(promotion.endsOn)}.
            </p>
          )}
        </div>
      )}
      <form action={formAction} className={styles.form} noValidate>
        <ChangeFields productId={product.id} change="promotion" />
        <DiscountFields
          draft={draft}
          onChange={setDraft}
          today={today}
          idPrefix="editor-promotion"
          errors={{ startsOn: fields.startsOn, endsOn: fields.endsOn }}
        />
        <PromotionPreview regularPrice={product.price} draft={draft} today={today} />
        <div className={styles.actions}>
          <button type="submit" className={buttonClass()} disabled={pending}>
            {pending ? "Guardando…" : "Guardar oferta"}
          </button>
        </div>
      </form>
      {promotion !== null && (
        <form action={formAction}>
          <ChangeFields productId={product.id} change="remove_promotion" />
          <button type="submit" className={buttonClass({ variant: "outline" })} disabled={pending}>
            Quitar oferta
          </button>
        </form>
      )}
      {feedback}
    </section>
  );
}

/** Acepta financiamiento y su nota opcional (A11). */
export function FinancingSection({ product, changeAction }: SectionProps) {
  const { formAction, pending, feedback } = useChange(changeAction, []);
  const [draft, setDraft] = useServerDraft(
    () => product.financing,
    JSON.stringify(product.financing),
  );
  return (
    <section className={styles.section} aria-labelledby="editor-financing-title">
      <h2 id="editor-financing-title">Financiamiento</h2>
      <form action={formAction} className={styles.form}>
        <ChangeFields productId={product.id} change="financing" />
        <label className={styles.switch}>
          Acepta financiamiento
          <input
            type="checkbox"
            name={ADMIN_FIELDS.financingAccepted}
            checked={draft.accepted}
            onChange={(event) => setDraft({ ...draft, accepted: event.target.checked })}
          />
        </label>
        {draft.accepted && (
          <div className={styles.field}>
            <label className={styles.label} htmlFor="editor-financing-note">
              Nota <span className={styles.optional}>(opcional)</span>
            </label>
            <input
              id="editor-financing-note"
              className={styles.input}
              name={ADMIN_FIELDS.financingNote}
              maxLength={200}
              placeholder="Consulta las condiciones por WhatsApp."
              value={draft.note}
              onChange={(event) => setDraft({ ...draft, note: event.target.value })}
            />
          </div>
        )}
        <p className={styles.hint}>
          Es informativo: la tienda no calcula cuotas; las condiciones se acuerdan por WhatsApp.
        </p>
        <div className={styles.actions}>
          <button type="submit" className={buttonClass()} disabled={pending}>
            {pending ? "Guardando…" : "Guardar financiamiento"}
          </button>
        </div>
        {feedback}
      </form>
    </section>
  );
}

const DETAIL_FIELDS: readonly AdminField[] = [
  "name",
  "categoryId",
  "reference",
  "images",
  "highlights",
  "specifications",
];

const detailId = (field: AdminField) => `editor-${field}`;

/** Nombre, categoría, referencia, fotos, descripción, puntos clave, especificaciones y modelo (A1). */
export function DetailsSection({
  product,
  changeAction,
  categories,
  uploadPhotoAction,
}: SectionProps & {
  readonly categories: readonly AdminCategoryDto[];
  readonly uploadPhotoAction: PhotoUploadAction;
}) {
  const { state, formAction, pending, fields, feedback } = useChange(changeAction, DETAIL_FIELDS);
  const signature = JSON.stringify([
    product.name,
    product.category.id,
    product.reference,
    product.description,
    product.highlights,
    product.specifications,
    product.modelKey,
  ]);
  const [draft, setDraft] = useServerDraft(
    () => ({
      name: product.name,
      categoryId: product.category.id,
      reference: product.reference,
      description: product.description,
      highlights: product.highlights.join("\n"),
      specifications: formatSpecifications(product.specifications),
      modelKey: product.modelKey ?? "",
    }),
    signature,
  );
  const [images, setImages] = useServerDraft<readonly ImageInput[]>(
    () => product.images,
    JSON.stringify(product.images),
  );
  useFocusFirstInvalid(state, fields, DETAIL_FIELDS, detailId);
  const set = (patch: Partial<typeof draft>) => setDraft({ ...draft, ...patch });
  const invalid = (field: AdminField) => ({
    "aria-invalid": fields[field] !== undefined,
    "aria-describedby": describedBy(fields[field] !== undefined && `${detailId(field)}-error`),
  });

  return (
    <section className={`${styles.section} ${styles.wide}`} aria-labelledby="editor-details-title">
      <h2 id="editor-details-title">Fotos y datos</h2>
      <form action={formAction} className={styles.form} noValidate>
        <ChangeFields productId={product.id} change="details" />
        <div className={styles.field}>
          <label className={styles.label} htmlFor={detailId("name")}>
            Nombre
          </label>
          <input
            id={detailId("name")}
            className={styles.input}
            name={ADMIN_FIELDS.name}
            maxLength={120}
            value={draft.name}
            onChange={(event) => set({ name: event.target.value })}
            {...invalid("name")}
          />
          <FieldError id={`${detailId("name")}-error`} message={fields.name} />
        </div>
        <div className={styles.pair}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor={detailId("categoryId")}>
              Categoría
            </label>
            <select
              id={detailId("categoryId")}
              className={`${styles.input} ${styles.select}`}
              name={ADMIN_FIELDS.categoryId}
              value={draft.categoryId}
              onChange={(event) => set({ categoryId: event.target.value })}
              {...invalid("categoryId")}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <FieldError id={`${detailId("categoryId")}-error`} message={fields.categoryId} />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor={detailId("reference")}>
              Referencia
            </label>
            <input
              id={detailId("reference")}
              className={styles.input}
              name={ADMIN_FIELDS.reference}
              autoCapitalize="characters"
              autoComplete="off"
              maxLength={32}
              value={draft.reference}
              onChange={(event) => set({ reference: event.target.value })}
              {...invalid("reference")}
            />
            <FieldError id={`${detailId("reference")}-error`} message={fields.reference} />
          </div>
        </div>
        <PhotoManager
          images={images}
          onChange={setImages}
          uploadAction={uploadPhotoAction}
          inputId={detailId("images")}
          error={fields.images}
        />
        <div className={styles.field}>
          <label className={styles.label} htmlFor="editor-description">
            Descripción <span className={styles.optional}>(opcional)</span>
          </label>
          <textarea
            id="editor-description"
            className={`${styles.input} ${styles.textarea}`}
            name={ADMIN_FIELDS.description}
            value={draft.description}
            onChange={(event) => set({ description: event.target.value })}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={detailId("highlights")}>
            Puntos clave <span className={styles.optional}>(uno por línea)</span>
          </label>
          <textarea
            id={detailId("highlights")}
            className={`${styles.input} ${styles.textarea}`}
            name={ADMIN_FIELDS.highlights}
            value={draft.highlights}
            onChange={(event) => set({ highlights: event.target.value })}
            {...invalid("highlights")}
          />
          <FieldError id={`${detailId("highlights")}-error`} message={fields.highlights} />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={detailId("specifications")}>
            Especificaciones{" "}
            <span className={styles.optional}>(una por línea, como «Velocidad: 45 ppm»)</span>
          </label>
          <textarea
            id={detailId("specifications")}
            className={`${styles.input} ${styles.textarea}`}
            name={ADMIN_FIELDS.specifications}
            value={draft.specifications}
            onChange={(event) => set({ specifications: event.target.value })}
            {...invalid("specifications")}
          />
          <FieldError id={`${detailId("specifications")}-error`} message={fields.specifications} />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="editor-model">
            Modelo <span className={styles.optional}>(opcional)</span>
          </label>
          <input
            id="editor-model"
            className={styles.input}
            name={ADMIN_FIELDS.modelKey}
            autoComplete="off"
            value={draft.modelKey}
            onChange={(event) => set({ modelKey: event.target.value })}
            aria-describedby="editor-model-hint"
          />
          <p className={styles.hint} id="editor-model-hint">
            Escribe lo mismo en el nuevo, el reacondicionado y el importado de segunda del mismo
            equipo: la ficha los ofrece juntos.
          </p>
        </div>
        <div className={styles.actions}>
          <button type="submit" className={buttonClass()} disabled={pending}>
            {pending ? "Guardando…" : "Guardar fotos y datos"}
          </button>
        </div>
        {feedback}
      </form>
    </section>
  );
}
