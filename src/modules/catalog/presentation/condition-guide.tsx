import Image from "next/image";
import Link from "next/link";

import { CONDITION_DESCRIPTIONS, PRODUCT_CONDITIONS, type ProductCondition } from "../domain";

import { catalogHref } from "./catalog-href";
import { ConditionBadge } from "./condition-badge";
import styles from "./condition-guide.module.css";

const IMAGES: Record<ProductCondition, string> = {
  new: "/images/products/mfp-office-finisher--front3q.webp",
  like_new: "/images/products/mfp-office-color--front3q.webp",
  used: "/images/products/mfp-office-used--front3q.webp",
};

/** "Compra por condición": qué significa cada una y acceso directo a sus productos (C12, C15). */
export function ConditionGuide() {
  return (
    <ul className={styles.guide}>
      {PRODUCT_CONDITIONS.map((condition) => (
        <li key={condition}>
          <Link href={catalogHref({ conditions: [condition] })} className={styles.card}>
            <span className={styles.media}>
              <Image src={IMAGES[condition]} alt="" fill sizes="(min-width: 640px) 33vw, 88px" />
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
