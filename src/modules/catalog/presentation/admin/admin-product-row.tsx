"use client";

import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useActionState, useState } from "react";

import { calendarDate, formatCop, formatShortDate } from "@/shared/kernel";
import { Badge } from "@/shared/ui/badge";
import { buttonClass } from "@/shared/ui/button";
import { CardIcon, ClockIcon, StarIcon } from "@/shared/ui/icons";

import type { AdminProductSummaryDto } from "../../application";
import { PRODUCT_STATUSES, type ProductStatus } from "../../domain";
import { ConditionBadge } from "../condition-badge";
import { displayName } from "../display-name";

import { ADMIN_FIELDS } from "./admin-form-data";
import { FormFeedback } from "./admin-form-parts";
import {
  IDLE_PRODUCT_CHANGE_STATE,
  type ProductChangeAction,
  type ProductChangeState,
} from "./admin-form-state";
import { BoxIcon, EditIcon, EyeIcon, EyeOffIcon, PercentIcon } from "./admin-icons";
import { ADMIN_FAILED_MESSAGE, adminProductErrorMessage, isOfferConflict } from "./admin-messages";
import styles from "./admin-product-list.module.css";
import { PROMOTION_ANCHOR } from "./product-editor-sections";

/** Fila de la lista con el enlace a su editor (lo arma la página con las rutas del panel). */
export interface AdminListItem extends AdminProductSummaryDto {
  readonly editHref: Route;
}

const STATUS_SAVED: Record<ProductStatus, string> = {
  available: "Disponible en la tienda",
  sold_out: "Marcado como agotado",
  hidden: "Oculto de la tienda",
};

/** Qué decir cuando el cambio se guardó (se anuncia a los lectores de pantalla). */
function savedMessage(formData: FormData, name: string): string {
  const field = (key: string) => String(formData.get(key) ?? "");
  switch (field(ADMIN_FIELDS.change)) {
    case "price":
      return `${name}: precio actualizado.`;
    case "feature":
      return `${name}: destacado en el inicio.`;
    case "unfeature":
      return `${name}: ya no está destacado.`;
    default: {
      const status = PRODUCT_STATUSES.find((value) => value === field(ADMIN_FIELDS.status));
      return `${name}: ${status === undefined ? "cambio guardado" : STATUS_SAVED[status]}.`;
    }
  }
}

function errorText(state: ProductChangeState): string | null {
  if (state.status === "failed") return ADMIN_FAILED_MESSAGE;
  return state.status === "rejected" && state.error !== null
    ? adminProductErrorMessage(state.error)
    : null;
}

function Hidden({ name, value }: { name: string; value: string }) {
  return <input type="hidden" name={name} value={value} />;
}

/**
 * Un producto de la lista del panel con su edición rápida (A7): precio, visible u oculto (A3),
 * disponible o agotado (A4) y destacar con un solo botón (A9). Cada botón es un formulario que llama a
 * la Server Action con el cambio; el producto se vuelve a pintar con lo que devuelva el servidor.
 */
export function AdminProductRow({
  item,
  changeAction,
  onSaved,
}: {
  item: AdminListItem;
  changeAction: ProductChangeAction;
  onSaved: (message: string) => void;
}) {
  const [editingPrice, setEditingPrice] = useState(false);
  const [price, setPrice] = useState(String(item.price));
  const [state, formAction, pending] = useActionState(
    async (previous: ProductChangeState, formData: FormData) => {
      const next = await changeAction(previous, formData);
      if (next.status === "saved") {
        onSaved(savedMessage(formData, item.name));
        setEditingPrice(false);
      }
      return next;
    },
    IDLE_PRODUCT_CHANGE_STATE,
  );

  const visible = item.status !== "hidden";
  const featured = item.featured !== null && !item.featured.ended;
  const onSaleToday = item.currentPrice < item.price;
  const priceId = `price-${item.id}`;
  const errorId = `row-error-${item.id}`;
  const conflict = editingPrice && state.status === "rejected" && isOfferConflict(state.error);
  const error = errorText(state);

  const productFields = <Hidden name={ADMIN_FIELDS.productId} value={item.id} />;
  const statusForm = (target: ProductStatus, button: ReactNode) => (
    <form action={formAction}>
      {productFields}
      <Hidden name={ADMIN_FIELDS.change} value="status" />
      <Hidden name={ADMIN_FIELDS.status} value={target} />
      {button}
    </form>
  );

  return (
    <li
      className={`${styles.row} ${visible ? "" : styles.rowHidden}`}
      aria-labelledby={`name-${item.id}`}
    >
      <div className={styles.thumb}>
        <Image src={item.image.src} alt="" fill sizes="64px" />
      </div>
      <div className={styles.info}>
        <Link id={`name-${item.id}`} className={styles.name} href={item.editHref}>
          {displayName(item.name)}
        </Link>
        <div className={styles.meta}>
          <span>Ref. {item.reference}</span>
          <ConditionBadge condition={item.condition} />
          {item.status === "sold_out" && <Badge tone="soldOut">Agotado</Badge>}
          {item.status === "hidden" && <Badge tone="neutral">Oculto</Badge>}
          {featured && (
            <Badge tone="featured" icon={<StarIcon />}>
              Destacado
            </Badge>
          )}
          {item.financing.accepted && (
            <Badge tone="neutral" icon={<CardIcon />}>
              Financiamiento
            </Badge>
          )}
          {item.promotion?.status === "active" && (
            <span className={styles.deal}>
              <ClockIcon />
              Oferta hasta el {formatShortDate(calendarDate(item.promotion.endsOn))}
            </span>
          )}
          {item.promotion?.status === "scheduled" && item.promotion.startsOn !== null && (
            <span className={styles.scheduled}>
              <ClockIcon />
              Oferta desde el {formatShortDate(calendarDate(item.promotion.startsOn))}
            </span>
          )}
        </div>
      </div>

      <div className={styles.controls}>
        {editingPrice ? (
          <form
            action={formAction}
            className={styles.priceForm}
            noValidate
            onKeyDown={(event) => {
              if (event.key === "Escape") setEditingPrice(false);
            }}
          >
            {productFields}
            <Hidden name={ADMIN_FIELDS.change} value="price" />
            <label className="sr-only" htmlFor={priceId}>
              Nuevo precio de {item.name}
            </label>
            <input
              id={priceId}
              name={ADMIN_FIELDS.price}
              inputMode="numeric"
              autoComplete="off"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              aria-invalid={state.status === "rejected" && error !== null}
              aria-describedby={error === null ? undefined : errorId}
              // La persona abrió la edición para escribir el precio: el foco va directo al campo.
              autoFocus
            />
            <button type="submit" className={buttonClass({ size: "sm" })} disabled={pending}>
              {pending ? "Guardando…" : "Guardar"}
            </button>
            <button
              type="button"
              className={buttonClass({ variant: "outline", size: "sm" })}
              onClick={() => setEditingPrice(false)}
            >
              Cancelar
            </button>
            {conflict && (
              <>
                <button
                  type="submit"
                  name={ADMIN_FIELDS.removePromotion}
                  value="on"
                  className={buttonClass({ variant: "outline", size: "sm" })}
                  disabled={pending}
                >
                  Guardar y quitar la oferta
                </button>
                <a className={styles.toggle} href={`${item.editHref}#${PROMOTION_ANCHOR}`}>
                  Ajustar la oferta
                </a>
              </>
            )}
          </form>
        ) : (
          <button
            type="button"
            className={styles.toggle}
            onClick={() => {
              setPrice(String(item.price));
              setEditingPrice(true);
            }}
          >
            <span className={styles.price}>{formatCop(item.price)}</span>
            {onSaleToday && item.promotion !== null && (
              <span className={styles.priceOff}>-{item.promotion.discountPercent} %</span>
            )}
            <span className="sr-only">: editar el precio de {item.name}</span>
            <EditIcon />
          </button>
        )}

        {statusForm(
          visible ? "hidden" : "available",
          <button type="submit" className={styles.toggle} aria-pressed={visible} disabled={pending}>
            {visible ? <EyeIcon /> : <EyeOffIcon />}
            Visible
          </button>,
        )}
        {statusForm(
          item.status === "sold_out" ? "available" : "sold_out",
          <button
            type="submit"
            className={styles.toggle}
            aria-pressed={item.status === "sold_out"}
            disabled={pending || !visible}
          >
            <BoxIcon />
            Agotado
          </button>,
        )}
        <form action={formAction}>
          {productFields}
          <Hidden name={ADMIN_FIELDS.change} value={featured ? "unfeature" : "feature"} />
          <button
            type="submit"
            className={styles.toggle}
            aria-pressed={featured}
            disabled={pending || (!featured && item.status !== "available")}
          >
            <StarIcon />
            Destacado
          </button>
        </form>
        <a className={styles.toggle} href={`${item.editHref}#${PROMOTION_ANCHOR}`}>
          <PercentIcon />
          Oferta
        </a>
        <Link className={styles.toggle} href={item.editHref}>
          <EditIcon />
          Editar
        </Link>
      </div>

      <div className={styles.feedback} id={errorId}>
        {error !== null && <FormFeedback error={error} />}
      </div>
    </li>
  );
}
