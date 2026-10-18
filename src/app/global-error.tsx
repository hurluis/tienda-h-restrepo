"use client";

import "./globals.css";

/**
 * Último recurso si falla el layout raíz: reemplaza todo el documento, por eso trae su propio
 * `<html>`. Sin estilos de componentes ni fuentes: solo texto claro y un botón para reintentar.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es-CO">
      <body>
        <main className="container" style={{ paddingBlock: 48 }}>
          <h1>Algo salió mal</h1>
          <p>No pudimos cargar la tienda. Inténtalo de nuevo en unos segundos.</p>
          <button type="button" onClick={retry}>
            Reintentar
          </button>
        </main>
      </body>
    </html>
  );
}
