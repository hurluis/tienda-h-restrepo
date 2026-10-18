import Image from "next/image";
import Link from "next/link";

import type { CategoryDto } from "../application";

import { catalogHref } from "./catalog-href";
import styles from "./category-circles.module.css";

const OFFERS_IMAGE = "/images/products/mfp-desk--front3q.webp";

/** "Compra por categoría" del inicio: círculos con foto, más el acceso a las ofertas. */
export function CategoryCircles({ categories }: { categories: readonly CategoryDto[] }) {
  const items = [
    ...categories.map((category) => ({
      key: category.slug,
      name: category.name,
      href: catalogHref({ categories: [category.slug] }),
      image: category.imageSrc,
    })),
    { key: "ofertas", name: "Ofertas", href: catalogHref({ onSale: true }), image: OFFERS_IMAGE },
  ];
  return (
    <ul className={styles.circles}>
      {items.map((item) => (
        <li key={item.key}>
          <Link href={item.href} className={styles.item}>
            <span className={styles.circle}>
              {item.image !== null && (
                <Image src={item.image} alt="" width={132} height={132} sizes="132px" />
              )}
            </span>
            <span className={styles.name}>{item.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
