"use client";

import { useEffect } from "react";

import { Button } from "@/shared/ui/button";

import styles from "./status-page.module.css";

/**
 * Límite de error de las rutas. `retry` vuelve a pedir los datos y a renderizar el segmento
 * (estable desde Next.js 16.3); `error.digest` permite encontrar el error en los registros del servidor.
 */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className={`container ${styles.page}`}>
      <h1>Algo salió mal</h1>
      <p>No pudimos cargar esta página. Inténtalo de nuevo en unos segundos.</p>
      <Button onClick={retry}>Reintentar</Button>
    </main>
  );
}
