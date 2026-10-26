import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { CategoryDto } from "../application";

import { CategoryCircles } from "./category-circles";

const withPhoto: CategoryDto = {
  slug: "laminadoras",
  name: "Laminadoras",
  imageSrc: "/images/productos/laminadora-termica-a3-yatai-yt-320/01.webp",
  productCount: 1,
};
const empty: CategoryDto = {
  slug: "guillotinas",
  name: "Guillotinas",
  imageSrc: null,
  productCount: 0,
};
const unknown: CategoryDto = {
  slug: "categoria-nueva",
  name: "Categoría nueva",
  imageSrc: null,
  productCount: 0,
};

const circleOf = (name: string) => screen.getByRole("link", { name });

describe("CategoryCircles", () => {
  it("una categoría con foto la muestra y no dibuja ícono", () => {
    render(<CategoryCircles categories={[withPhoto]} hasOffers={false} />);
    const link = circleOf("Laminadoras");
    expect(link).toHaveAttribute("href", "/catalogo/laminadoras");
    expect(link.querySelector("img")).not.toBeNull();
    expect(link.querySelector("svg")).toBeNull();
  });

  it("una categoría sin foto dibuja su ícono y nunca una foto prestada", () => {
    render(<CategoryCircles categories={[empty]} hasOffers={false} />);
    const link = circleOf("Guillotinas");
    expect(link.querySelector("svg")).not.toBeNull();
    expect(link.querySelector("img")).toBeNull();
  });

  it("cada categoría conocida tiene su propio ícono y una desconocida usa el genérico", () => {
    const slugs = [
      "impresoras-y-produccion",
      "guillotinas",
      "toneres-y-suministros",
      "laminadoras",
      "argolladoras-y-perforadoras",
      "equipos-de-oficina",
      "identificacion",
      "papeleria",
    ];
    const drawings = slugs.map((slug) => {
      const { container, unmount } = render(
        <CategoryCircles
          categories={[{ slug, name: slug, imageSrc: null, productCount: 0 }]}
          hasOffers={false}
        />,
      );
      const drawing = container.querySelector("svg")?.innerHTML ?? "";
      unmount();
      return drawing;
    });
    expect(drawings.every((drawing) => drawing !== "")).toBe(true);
    expect(new Set(drawings).size).toBe(slugs.length);

    const { container } = render(<CategoryCircles categories={[unknown]} hasOffers={false} />);
    const generic = container.querySelector("svg")?.innerHTML ?? "";
    expect(generic).not.toBe("");
    expect(drawings).not.toContain(generic);
  });

  it("el círculo de Ofertas solo aparece si hay ofertas vigentes", () => {
    const { rerender } = render(<CategoryCircles categories={[empty]} hasOffers={false} />);
    expect(screen.queryByRole("link", { name: "Ofertas" })).not.toBeInTheDocument();

    rerender(<CategoryCircles categories={[empty]} hasOffers />);
    const offers = circleOf("Ofertas");
    expect(offers).toHaveAttribute("href", "/catalogo?oferta=1");
    // Un ícono de etiqueta, no un render de ejemplo.
    expect(offers.querySelector("svg")).not.toBeNull();
    expect(offers.querySelector("img")).toBeNull();
  });

  it("Ofertas va al final, después de las categorías", () => {
    render(<CategoryCircles categories={[withPhoto, empty]} hasOffers />);
    const names = within(screen.getByRole("list"))
      .getAllByRole("link")
      .map((link) => link.textContent);
    expect(names).toEqual(["Laminadoras", "Guillotinas", "Ofertas"]);
  });
});
