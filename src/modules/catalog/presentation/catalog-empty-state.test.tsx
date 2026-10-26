import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EMPTY_CATALOG_QUERY } from "../application/catalog-query";

import { CatalogEmptyState, catalogEmptyVariant } from "./catalog-empty-state";

const facets = {
  categories: [
    { slug: "guillotinas", name: "Guillotinas", imageSrc: null, productCount: 0 },
    { slug: "laminadoras", name: "Laminadoras", imageSrc: null, productCount: 0 },
  ],
};

describe("catalogEmptyVariant", () => {
  it("una categoría de la tienda sin otro filtro es el vacío de categoría, con su nombre", () => {
    expect(
      catalogEmptyVariant({ ...EMPTY_CATALOG_QUERY, categories: ["guillotinas"] }, facets),
    ).toEqual({ kind: "category", categoryName: "Guillotinas" });
    // El orden no es un filtro.
    expect(
      catalogEmptyVariant(
        { ...EMPTY_CATALOG_QUERY, categories: ["laminadoras"], sort: "price_asc" },
        facets,
      ),
    ).toEqual({ kind: "category", categoryName: "Laminadoras" });
  });

  it("solo el filtro de ofertas es el vacío de ofertas", () => {
    expect(catalogEmptyVariant({ ...EMPTY_CATALOG_QUERY, onSale: true }, facets)).toEqual({
      kind: "offers",
    });
  });

  it("cualquier otra combinación conserva el vacío de filtros", () => {
    const filters = { kind: "filters" };
    const of = (query: Partial<typeof EMPTY_CATALOG_QUERY>) =>
      catalogEmptyVariant({ ...EMPTY_CATALOG_QUERY, ...query }, facets);
    expect(of({})).toEqual(filters);
    expect(of({ categories: ["guillotinas"], onSale: true })).toEqual(filters);
    expect(of({ categories: ["guillotinas"], conditions: ["used"] })).toEqual(filters);
    expect(of({ categories: ["guillotinas"], financing: true })).toEqual(filters);
    expect(of({ categories: ["guillotinas"], text: "hp" })).toEqual(filters);
    expect(of({ categories: ["guillotinas", "laminadoras"] })).toEqual(filters);
    expect(of({ onSale: true, conditions: ["like_new"] })).toEqual(filters);
    expect(of({ text: "tóner" })).toEqual(filters);
    // Una categoría inventada en la URL no es una categoría de la tienda.
    expect(of({ categories: ["no-existe"] })).toEqual(filters);
  });
});

describe("CatalogEmptyState", () => {
  const whatsapp = "https://wa.me/?text=hola";

  it("categoría sin productos: promete productos pronto y ofrece WhatsApp o el catálogo", () => {
    render(
      <CatalogEmptyState
        variant={{ kind: "category", categoryName: "Guillotinas" }}
        whatsappHref={whatsapp}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Pronto tendremos productos en esta categoría" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Escríbenos por WhatsApp y te ayudamos a conseguirlo."),
    ).toBeInTheDocument();
    const chat = screen.getByRole("link", { name: "Escribir por WhatsApp" });
    expect(chat).toHaveAttribute("href", whatsapp);
    expect(chat).toHaveAttribute("target", "_blank");
    expect(chat).toHaveAttribute("rel", "noopener noreferrer");
    expect(chat.querySelector("svg")).not.toBeNull();
    expect(screen.getByRole("link", { name: "Ver todo el catálogo" })).toHaveAttribute(
      "href",
      "/catalogo",
    );
    expect(screen.queryByText(/No hay productos con esos filtros/)).not.toBeInTheDocument();
  });

  it("ofertas: dice la verdad (no hay ofertas vigentes) y ofrece el catálogo y WhatsApp", () => {
    render(<CatalogEmptyState variant={{ kind: "offers" }} whatsappHref={whatsapp} />);
    expect(
      screen.getByRole("heading", { name: "Por ahora no hay ofertas vigentes" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Cuando publiquemos una oferta la verás aquí. Mientras tanto, mira el catálogo o escríbenos por WhatsApp.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver el catálogo" })).toHaveAttribute(
      "href",
      "/catalogo",
    );
    expect(screen.getByRole("link", { name: "Escribir por WhatsApp" })).toHaveAttribute(
      "href",
      whatsapp,
    );
  });

  it("filtros: conserva el vacío de siempre", () => {
    render(<CatalogEmptyState variant={{ kind: "filters" }} whatsappHref={whatsapp} />);
    expect(
      screen.getByRole("heading", { name: "No hay productos con esos filtros" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Limpiar filtros" })).toHaveAttribute(
      "href",
      "/catalogo",
    );
    expect(screen.getByRole("link", { name: "Preguntar por WhatsApp" })).toHaveAttribute(
      "href",
      whatsapp,
    );
  });

  it("cada variante ofrece un solo enlace a WhatsApp y un solo acceso interno", () => {
    for (const variant of [
      { kind: "category", categoryName: "Guillotinas" },
      { kind: "offers" },
      { kind: "filters" },
    ] as const) {
      const { container, unmount } = render(
        <CatalogEmptyState variant={variant} whatsappHref={whatsapp} />,
      );
      const links = Array.from(container.querySelectorAll("a"));
      expect(links).toHaveLength(2);
      expect(links.filter((link) => link.href === whatsapp)).toHaveLength(1);
      expect(
        links.filter((link) => link.getAttribute("href")?.startsWith("/catalogo")),
      ).toHaveLength(1);
      unmount();
    }
  });
});
