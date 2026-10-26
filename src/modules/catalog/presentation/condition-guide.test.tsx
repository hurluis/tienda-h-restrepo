import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ConditionGuide } from "./condition-guide";

describe("ConditionGuide", () => {
  it("explica las tres condiciones con los rótulos y las descripciones del cliente (C12, C15)", () => {
    render(<ConditionGuide />);
    const expected = [
      { label: "Nuevo", text: "Producto sin uso.", href: "/catalogo?condicion=new" },
      {
        label: "Reacondicionada",
        text: "Equipo usado que nuestro taller revisó y restauró antes de ponerlo a la venta.",
        href: "/catalogo?condicion=like_new",
      },
      {
        label: "Importada de segunda",
        text: "Equipo usado traído de otro país. Puede tener señales de uso.",
        href: "/catalogo?condicion=used",
      },
    ];
    const cards = screen.getAllByRole("link");
    expect(cards).toHaveLength(expected.length);
    expected.forEach(({ label, text, href }, index) => {
      const card = within(cards[index] ?? document.body);
      expect(card.getByText(label)).toBeInTheDocument();
      expect(card.getByText(text)).toBeInTheDocument();
      expect(cards[index]).toHaveAttribute("href", href);
    });
  });

  it("no usa fotos de ejemplo: cada tarjeta lleva el ícono grande de su condición", () => {
    const { container } = render(<ConditionGuide />);
    expect(container.querySelector("img")).toBeNull();
    for (const card of screen.getAllByRole("link")) {
      // Un ícono en la insignia y otro, grande, en el recuadro del color de la condición.
      expect(card.querySelectorAll("svg")).toHaveLength(2);
    }
  });
});
