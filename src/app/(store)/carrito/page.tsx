import type { Metadata } from "next";
import { Suspense } from "react";

import { routes } from "@/shared/config/routes";

import { Breadcrumbs } from "../_components/breadcrumbs";
import page from "../_components/page.module.css";

import { CartContent } from "./_components/cart-content";

export const metadata: Metadata = {
  title: "Carrito",
  robots: { index: false },
  alternates: { canonical: routes.cart() },
};

/** Carrito (requisito C7). Depende de la cookie del navegador: se renderiza en cada visita. */
export default function CartPage() {
  return (
    <main className={`container ${page.page}`}>
      <Breadcrumbs items={[{ label: "Inicio", href: routes.home() }, { label: "Carrito" }]} />
      <Suspense fallback={<p className={page.loading}>Cargando tu carrito…</p>}>
        <CartContent />
      </Suspense>
    </main>
  );
}
