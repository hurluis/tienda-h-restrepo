"use client";

import Link from "next/link";
import { useState } from "react";

import { panelRoutes } from "@/shared/config/panel-routes";
import { buttonClass } from "@/shared/ui/button";

import type { AdminProductDto, VariantGroupDto } from "../../application";

import styles from "./admin.module.css";
import { VARIANT_FIELDS as F } from "./variant-form-data";
import type { VariantAction } from "./variant-form-state";
import { useVariantForm, VariantOptionFields, VariantSubmit } from "./variant-forms";

/** El dueño elige el grupo y los valores: ninguna semejanza de nombres agrupa productos automáticamente. */
export function ProductVariantsSection({
  product,
  groups,
  action,
}: {
  product: AdminProductDto;
  groups: readonly VariantGroupDto[];
  action: VariantAction;
}) {
  const { formAction, pending, feedback } = useVariantForm(action);
  const [groupId, setGroupId] = useState(product.variant?.groupId ?? "");
  const selected = groups.find((group) => group.id === groupId);
  const current = groups.find((group) => group.id === product.variant?.groupId);
  return (
    <section className={`${styles.section} ${styles.wide}`} aria-labelledby="editor-variants-title">
      <h2 id="editor-variants-title">Variantes</h2>
      <p className={styles.hint}>
        Agrupa las versiones del mismo artículo. Cada variante mantiene su foto, precio y
        referencia.
      </p>
      <Link className={styles.link} href={panelRoutes.variants()}>
        Administrar grupos de variantes
      </Link>
      <form action={formAction} className={styles.form}>
        <input type="hidden" name={F.operation} value="assign" />
        <input type="hidden" name={F.productId} value={product.id} />
        <label className={styles.label} htmlFor="editor-variant-group">
          Grupo de variantes
        </label>
        <select
          id="editor-variant-group"
          name={F.groupId}
          className={`${styles.input} ${styles.select}`}
          value={groupId}
          onChange={(event) => setGroupId(event.target.value)}
        >
          <option value="">Sin grupo</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </select>
        <div key={groupId} className={styles.form}>
          <VariantOptionFields
            dimensions={selected?.dimensions ?? []}
            values={selected?.id === current?.id ? product.variant?.options : {}}
            prefix="editor-variant"
          />
        </div>
        <div className={styles.actions}>
          <VariantSubmit pending={pending}>Guardar variantes</VariantSubmit>
        </div>
        {feedback}
      </form>
      {current !== undefined && (
        <>
          <ul className={styles.variantLinks} aria-label="Variantes del grupo">
            {current.products
              .filter((other) => other.id !== product.id)
              .map((other) => (
                <li key={other.id}>
                  <Link className={styles.link} href={panelRoutes.product(other.id)}>
                    {Object.values(other.options).join(" · ")} · Ref. {other.reference}
                  </Link>
                </li>
              ))}
          </ul>
          <DuplicateVariantForm product={product} group={current} action={action} />
        </>
      )}
    </section>
  );
}

function DuplicateVariantForm({
  product,
  group,
  action,
}: {
  product: AdminProductDto;
  group: VariantGroupDto;
  action: VariantAction;
}) {
  const { formAction, pending, feedback } = useVariantForm(action);
  return (
    <form action={formAction} className={styles.form} aria-label="Crear otra variante">
      <h3>Crear otra variante</h3>
      <p className={styles.hint}>
        Se copian los datos y las fotos con referencia nueva, sin oferta ni destacado. Escribe los
        valores de la nueva versión y luego podrás ajustar su precio y foto.
      </p>
      <input type="hidden" name={F.operation} value="duplicate" />
      <input type="hidden" name={F.productId} value={product.id} />
      <VariantOptionFields
        dimensions={group.dimensions}
        prefix="duplicate-variant"
        labelPrefix="Nueva variante: "
      />
      <div className={styles.actions}>
        <button type="submit" className={buttonClass({ variant: "outline" })} disabled={pending}>
          {pending ? "Creando…" : "Crear otra variante"}
        </button>
      </div>
      {feedback}
    </form>
  );
}
