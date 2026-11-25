import { readFileSync } from "node:fs";
import path from "node:path";

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Logo } from "./logo";

describe("Logo", () => {
  // El texto alternativo nombra el enlace para lectores de pantalla y para Google (texto del enlace).
  it("es un solo enlace al inicio nombrado por el texto alternativo del logo", () => {
    const { container } = render(<Logo name="Jorge H. Restrepo" />);
    expect(screen.getByRole("link", { name: "Jorge H. Restrepo" })).toHaveAttribute("href", "/");
    const image = container.querySelector("img");
    expect(image).toHaveAttribute("alt", "Jorge H. Restrepo");
    expect(image).toHaveAttribute("loading", "lazy");
    expect(image).toHaveAttribute("width", "440");
    expect(image).toHaveAttribute("height", "156");
  });

  it("el encabezado puede cargarlo sin esperar, porque está en la primera pantalla", () => {
    const { container } = render(<Logo name="Jorge H. Restrepo" loading="eager" />);
    expect(container.querySelector("img")).toHaveAttribute("loading", "eager");
  });

  // El logotipo es transparente con letras oscuras y la tienda no tiene tema oscuro: sin "only light",
  // el oscurecimiento automático del celular lo deja como caja blanca o con el nombre invisible.
  it("la página declara que no admite oscurecimiento automático", () => {
    const tokens = readFileSync(path.join(__dirname, "tokens.css"), "utf8");
    expect(tokens).toMatch(/color-scheme:\s*only light;/);
  });
});
