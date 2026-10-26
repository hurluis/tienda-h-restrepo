import Image from "next/image";
import Link from "next/link";

import { TagIcon } from "@/shared/ui/icons";

import type { CategoryDto } from "../application";

import { catalogHref } from "./catalog-href";
import { CategoryIcon } from "./category-icon";
import styles from "./category-circles.module.css";

/**
 * "Compra por categoría" del inicio: un círculo por categoría, con la foto de su producto más reciente
 * o, si todavía no tiene productos, su ícono. El acceso a "Ofertas" solo existe mientras haya ofertas.
 */
export function CategoryCircles({
  categories,
  hasOffers,
}: {
  categories: readonly CategoryDto[];
  hasOffers: boolean;
}) {
  return (
    <ul className={styles.circles}>
      {categories.map((category) => (
        <li key={category.slug}>
          <Link href={catalogHref({ categories: [category.slug] })} className={styles.item}>
            <span className={styles.circle}>
              {category.imageSrc !== null ? (
                <Image src={category.imageSrc} alt="" width={132} height={132} sizes="132px" />
              ) : (
                <span className={styles.icon}>
                  <CategoryIcon slug={category.slug} />
                </span>
              )}
            </span>
            <span className={styles.name}>{category.name}</span>
          </Link>
        </li>
      ))}
      {hasOffers && (
        <li>
          <Link href={catalogHref({ onSale: true })} className={styles.item}>
            <span className={`${styles.circle} ${styles.offers}`}>
              <span className={styles.icon}>
                <TagIcon />
              </span>
            </span>
            <span className={styles.name}>Ofertas</span>
          </Link>
        </li>
      )}
    </ul>
  );
}
