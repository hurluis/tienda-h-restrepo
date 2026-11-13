"use client";

import Link from "next/link";

import { panelRoutes } from "@/shared/config/panel-routes";
import { buttonClass } from "@/shared/ui/button";

import type { VariantGroupDto } from "../../application";

import styles from "./admin.module.css";
import { useServerDraft } from "./admin-form-parts";
import { VARIANT_FIELDS as F } from "./variant-form-data";
import type { VariantAction } from "./variant-form-state";
import { useVariantForm, VariantSubmit } from "./variant-forms";

export function VariantGroupManager({
  groups,
  action,
}: {
  groups: readonly VariantGroupDto[];
  action: VariantAction;
}) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Grupos de variantes</h1>
        <p className={styles.hint}>
          Organiza las versiones de un mismo artículo. Une los productos desde su editor.
        </p>
      </header>
      <GroupForm action={action} />
      {groups.length === 0 && <p>Aún no hay grupos de variantes.</p>}
      {groups.map((group) => (
        <GroupForm key={group.id} group={group} action={action} />
      ))}
    </div>
  );
}

function GroupForm({ group, action }: { group?: VariantGroupDto; action: VariantAction }) {
  const { formAction, pending, feedback } = useVariantForm(action);
  const [draft, setDraft] = useServerDraft(
    () => ({
      name: group?.name ?? "",
      dimensions: [...(group?.dimensions ?? [""])],
      members: (group?.products ?? []).map((product) => ({
        ...product,
        values: (group?.dimensions ?? []).map((dimension) => product.options[dimension] ?? ""),
      })),
    }),
    JSON.stringify(group),
  );
  const prefix = `variant-group-${group?.id ?? "new"}`;
  const updateDimension = (index: number, value: string) =>
    setDraft({
      ...draft,
      dimensions: draft.dimensions.map((dimension, at) => (at === index ? value : dimension)),
    });
  const removeDimension = (index: number) =>
    setDraft({
      ...draft,
      dimensions: draft.dimensions.filter((_, at) => at !== index),
      members: draft.members.map((member) => ({
        ...member,
        values: member.values.filter((_, at) => at !== index),
      })),
    });
  const move = (index: number, direction: number) => {
    const members = [...draft.members];
    const member = members[index];
    const target = members[index + direction];
    if (member === undefined || target === undefined) return;
    members[index] = target;
    members[index + direction] = member;
    setDraft({ ...draft, members });
  };
  return (
    <section className={`${styles.section} ${styles.wide}`} aria-labelledby={`${prefix}-title`}>
      <h2 id={`${prefix}-title`}>{group?.name ?? "Crear un grupo"}</h2>
      <form action={formAction} className={styles.form}>
        <input type="hidden" name={F.operation} value="save" />
        <input type="hidden" name={F.groupId} value={group?.id ?? ""} />
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${prefix}-name`}>
            Nombre del grupo
          </label>
          <input
            id={`${prefix}-name`}
            className={styles.input}
            name={F.name}
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            maxLength={120}
            required
          />
        </div>
        <fieldset className={`${styles.form} ${styles.field}`}>
          <legend>Dimensiones</legend>
          <p className={styles.hint}>
            De una a tres, por ejemplo Tamaño, Capacidad o Color. Al cambiarlas, completa los
            valores de todas las variantes.
          </p>
          {draft.dimensions.map((dimension, index) => (
            <div key={index} className={styles.variantDimension}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor={`${prefix}-dimension-${index}`}>
                  Dimensión {index + 1}
                </label>
                <input
                  id={`${prefix}-dimension-${index}`}
                  className={styles.input}
                  name={F.dimension}
                  value={dimension}
                  onChange={(event) => updateDimension(index, event.target.value)}
                  maxLength={40}
                  required
                />
              </div>
              <button
                type="button"
                className={buttonClass({ variant: "outline", size: "sm" })}
                onClick={() => removeDimension(index)}
                disabled={draft.dimensions.length === 1}
              >
                Quitar dimensión {index + 1}
              </button>
            </div>
          ))}
          {draft.dimensions.length < 3 && (
            <button
              type="button"
              className={buttonClass({ variant: "outline", size: "sm" })}
              onClick={() => setDraft({ ...draft, dimensions: [...draft.dimensions, ""] })}
            >
              Agregar dimensión
            </button>
          )}
        </fieldset>
        {draft.members.length > 0 && (
          <p className={styles.hint}>
            La primera variante es la principal del catálogo. Quitar una variante de esta lista no
            borra su producto; guarda el grupo para aplicar los cambios.
          </p>
        )}
        <ol className={styles.variantMembers} aria-label="Orden de variantes">
          {draft.members.map((member, index) => (
            <li key={member.id} className={styles.variantMember}>
              <input type="hidden" name={F.member} value={member.id} />
              <Link className={styles.link} href={panelRoutes.product(member.id)}>
                {member.name} · Ref. {member.reference}
              </Link>
              {draft.dimensions.map((dimension, at) => (
                <div key={at} className={styles.field}>
                  <label className={styles.label} htmlFor={`${prefix}-${member.id}-${at}`}>
                    {dimension || `Dimensión ${at + 1}`} · {member.reference}
                  </label>
                  <input
                    id={`${prefix}-${member.id}-${at}`}
                    className={styles.input}
                    name={F.memberOption(member.id, at)}
                    value={member.values[at] ?? ""}
                    maxLength={40}
                    required
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        members: draft.members.map((other) =>
                          other.id !== member.id
                            ? other
                            : {
                                ...other,
                                values: draft.dimensions.map((_, position) =>
                                  position === at
                                    ? event.target.value
                                    : (other.values[position] ?? ""),
                                ),
                              },
                        ),
                      })
                    }
                  />
                </div>
              ))}
              <div className={styles.actions}>
                <button
                  type="button"
                  className={buttonClass({ variant: "outline", size: "sm" })}
                  aria-label={`Subir ${member.reference}`}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  Subir
                </button>
                <button
                  type="button"
                  className={buttonClass({ variant: "outline", size: "sm" })}
                  aria-label={`Bajar ${member.reference}`}
                  disabled={index === draft.members.length - 1}
                  onClick={() => move(index, 1)}
                >
                  Bajar
                </button>
                <button
                  type="button"
                  className={buttonClass({ variant: "outline", size: "sm" })}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      members: draft.members.filter((other) => other.id !== member.id),
                    })
                  }
                >
                  Quitar {member.reference} del grupo
                </button>
              </div>
            </li>
          ))}
        </ol>
        <div className={styles.actions}>
          <VariantSubmit pending={pending}>
            {group === undefined ? "Crear grupo" : "Guardar grupo"}
          </VariantSubmit>
        </div>
        {feedback}
      </form>
      {group !== undefined && <DeleteGroupForm group={group} action={action} />}
    </section>
  );
}

function DeleteGroupForm({ group, action }: { group: VariantGroupDto; action: VariantAction }) {
  const { formAction, pending, feedback } = useVariantForm(action);
  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name={F.operation} value="delete" />
      <input type="hidden" name={F.groupId} value={group.id} />
      <p className={styles.hint}>
        Borrar el grupo deja sus productos separados y conserva todas sus fichas.
      </p>
      <button type="submit" className={buttonClass({ variant: "outline" })} disabled={pending}>
        {pending ? "Borrando…" : "Borrar grupo"}
      </button>
      {feedback}
    </form>
  );
}
