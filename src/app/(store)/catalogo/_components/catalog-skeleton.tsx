import styles from "../catalog.module.css";

/**
 * Esqueleto mientras llegan los productos que dependen de la URL (filtros, búsqueda).
 * No se muestra la lista sin filtros como respaldo: en una URL filtrada enseñaría por un instante
 * productos que no corresponden (ADR-0006).
 */
export function CatalogSkeleton() {
  return (
    <div className={styles.layout} aria-busy="true" aria-label="Cargando productos">
      <div className={styles.skeletonSidebar} />
      <div className={styles.skeleton}>
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className={styles.skeletonCard} />
        ))}
      </div>
    </div>
  );
}
