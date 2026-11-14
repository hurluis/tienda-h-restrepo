import { render, screen, within } from "@testing-library/react";
import { renderToReadableStream } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { STORE } from "@/shared/config/store";

import ContactPage from "../contacto/page";

import { BusinessDetails } from "./legal-page";
import { SiteFooter } from "./site-footer";
import { VisitStore } from "./visit-store";

// Las lecturas del servidor (WhatsApp, catálogo, acción del formulario) no importan aquí: solo el horario.
vi.mock("@/server/whatsapp", () => ({ contactChatLink: async () => "https://wa.me/573000000000" }));
vi.mock("@/server/catalog-queries", () => ({ listCatalog: async () => ({ items: [] }) }));
vi.mock("@/server/actions/quote-actions", () => ({ requestQuoteAction: vi.fn() }));
// Las migas de pan llevan el botón Volver, que usa el router.
vi.mock("@/server/site", () => ({ siteUrl: () => "https://tienda.test" }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ back: vi.fn() }) }));

// La corrección 3 del cliente: el horario es un texto fijo, sin estado que cambie con la hora.
const OPEN_ALWAYS = "Abierto 24/7";

describe("horario de atención: Abierto 24/7", () => {
  it("el dato del negocio es el texto fijo", () => {
    expect(STORE.hours).toBe(OPEN_ALWAYS);
  });

  it("el pie de página lo dice y ya no habla de horario por confirmar", () => {
    render(<SiteFooter categories={[]} year={2026} />);
    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText(/Abierto 24\/7\./)).toBeInTheDocument();
    expect(footer).not.toHaveTextContent(/por confirmar/i);
  });

  it("la tarjeta 'Visita la tienda' lo muestra una vez, sin horas ni 'ahora'", async () => {
    render(await VisitStore({ titleId: "visit-title" }));
    expect(screen.getAllByText(OPEN_ALWAYS)).toHaveLength(1);
    expect(screen.getByText("Carrera 70A # 43-29, Medellín")).toBeInTheDocument();
    expect(screen.getByText("305 295 1039")).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(/cerrado|ahora|a\. m\.|p\. m\./i);
  });

  it("contacto lo muestra en el encabezado y en la tarjeta de visita", async () => {
    // VisitStore es un componente asíncrono de servidor: React en el navegador no lo resuelve, el render
    // de servidor sí. Se compara el HTML que recibiría la persona.
    const stream = await renderToReadableStream(await ContactPage());
    const html = await new Response(stream).text();
    expect(html.match(/Abierto 24\/7/g)).toHaveLength(2);
    expect(html).not.toMatch(/horario de tienda|cerrado|a\. m\.|p\. m\./i);
  });

  it("los datos de las páginas legales dan el mismo horario", () => {
    render(<BusinessDetails />);
    expect(screen.getByText("Horario de atención").nextElementSibling).toHaveTextContent(
      OPEN_ALWAYS,
    );
  });
});
