import { readFileSync } from "node:fs";
import path from "node:path";

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Logo } from "./logo";

describe("Logo", () => {
  it("es un solo enlace al inicio con nombre accesible y la imagen decorativa", () => {
    const { container } = render(<Logo name="Jorge H. Restrepo" />);
    expect(screen.getByRole("link", { name: "Jorge H. Restrepo, ir al inicio" })).toHaveAttribute(
      "href",
      "/",
    );
    const image = container.querySelector("img");
    expect(image).toHaveAttribute("alt", "");
    expect(image).toHaveAttribute("width", "440");
    expect(image).toHaveAttribute("height", "156");
  });

  // El logotipo es transparente con letras oscuras y la tienda no tiene tema oscuro: sin "only light",
  // el oscurecimiento automático del celular lo deja como caja blanca o con el nombre invisible.
  it("la página declara que no admite oscurecimiento automático", () => {
    const tokens = readFileSync(path.join(__dirname, "tokens.css"), "utf8");
    expect(tokens).toMatch(/color-scheme:\s*only light;/);
  });
});
