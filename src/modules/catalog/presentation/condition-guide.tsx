import Link from "next/link";

import { CONDITION_DESCRIPTIONS, PRODUCT_CONDITIONS } from "../domain";

import { catalogHref } from "./catalog-href";
import { CONDITION_ICONS, ConditionBadge } from "./condition-badge";
import styles from "./condition-guide.module.css";

/**
 * "Compra por condición": qué significa cada una y acceso directo a sus productos (C12, C15).
 * El recuadro lleva el color y el ícono de la condición y no una foto: un equipo concreto sugeriría que
 * esa es la unidad que se vende (ADR-0021).
 */
export function ConditionGuide() {
  return (
    <ul className={styles.guide}>
      {PRODUCT_CONDITIONS.map((condition) => (
        <li key={condition}>
          <Link href={catalogHref({ conditions: [condition] })} className={styles.card}>
            <span className={`${styles.media} ${styles[condition]}`}>
              {CONDITION_ICONS[condition]}
            </span>
            <div className={styles.text}>
              <h3>
                <ConditionBadge condition={condition} />
              </h3>
              <p>{CONDITION_DESCRIPTIONS[condition]}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
