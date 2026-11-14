import Link from "next/link";

import type { CategoryDto } from "@/modules/catalog";
import { routes } from "@/shared/config/routes";
import { STORE } from "@/shared/config/store";

import page from "./page.module.css";

export function AboutStore({ categories }: { categories: readonly CategoryDto[] }) {
  return (
    <section className={page.panel} aria-labelledby="about-title">
      <h2 id="about-title">Quiénes somos</h2>
      <p className={page.panelLead}>
        {STORE.name} es una tienda de {STORE.city} dedicada a{" "}
        {STORE.tagline.toLocaleLowerCase("es-CO")}. En nuestro catálogo encuentras{" "}
        {categories.map((category) => category.name.toLocaleLowerCase("es-CO")).join(", ")}.
      </p>
      <p>
        {STORE.address}. {STORE.hours}. Puedes hacer tu pedido por WhatsApp, comprar en la tienda
        física o solicitar una <Link href={routes.contact()}>cotización por correo</Link>.
      </p>
    </section>
  );
}
