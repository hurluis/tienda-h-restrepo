import styles from "./product-page.module.css";

/**
 * Armazón de la ficha mientras llega el producto (depende del slug, ADR-0006): da forma a la foto y al
 * texto principal. No reserva las migas ni la caja de compra, así que la página aún se reacomoda al llegar.
 */
export function ProductSkeleton() {
  return (
    <div className={styles.skeleton} role="status" aria-busy="true">
      <span className="sr-only">Cargando producto…</span>
      <div className={styles.skeletonPhoto} />
      <div className={styles.skeletonInfo}>
        <div className={styles.skeletonLine} data-size="title" />
        <div className={styles.skeletonLine} data-size="short" />
        <div className={styles.skeletonLine} data-size="price" />
        <div className={styles.skeletonButton} />
      </div>
    </div>
  );
}
