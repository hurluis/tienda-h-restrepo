import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { ProductSummaryDto } from "../application";

import { ProductCard } from "./product-card";

const product: ProductSummaryDto = {
  id: "mf",
  slug: "mf-4501-cn",
  reference: "MF-4501-CN",
  name: "Multifuncional láser",
  category: { slug: "multifuncionales", name: "Multifuncionales" },
  condition: "like_new",
  isUniquePiece: true,
  status: "available",
  image: { src: "/a.webp", alt: "a" },
  price: {
    amount: 245_700,
    regularAmount: 289_000,
    onSale: true,
    savings: 43_300,
    discountPercent: 15,
    offerEndsOn: "2026-10-31",
  },
  financing: { accepted: true, note: "" },
};

describe("ProductCard", () => {
  it("anuncia más opciones solo cuando el catálogo tiene otras variantes visibles", () => {
    const { rerender } = render(<ProductCard product={{ ...product, hasMoreOptions: true }} />);
    expect(screen.getByText("Más opciones")).toBeInTheDocument();
    rerender(<ProductCard product={product} />);
    expect(screen.queryByText("Más opciones")).toBeNull();
  });
  it("el enlace del título lleva el indicador de carga sin cambiar su nombre accesible", () => {
    render(<ProductCard product={product} />);
    const link = screen.getByRole("link", { name: "Multifuncional láser" });
    expect(link.querySelector("span[aria-hidden='true']")).not.toBeNull();
  });

  it("en oferta muestra condición, porcentaje, financiamiento y pieza única (C12, C17, C19, C15)", () => {
    render(<ProductCard product={product} />);
    const card = screen.getByRole("article");
    expect(within(card).getByText("Reacondicionada")).toBeInTheDocument();
    expect(within(card).getByText("-15 %")).toBeInTheDocument();
    expect(within(card).getByText("Financiamiento")).toBeInTheDocument();
    expect(within(card).getByText(/Pieza única/)).toBeInTheDocument();
    expect(within(card).getByRole("link", { name: "Multifuncional láser" })).toHaveAttribute(
      "href",
      "/producto/mf-4501-cn",
    );
  });

  it("muestra el botón que compone la capa web", () => {
    render(<ProductCard product={product} action={<button type="button">Agregar</button>} />);
    expect(screen.getByRole("button", { name: "Agregar" })).toBeInTheDocument();
  });

  it("agotada no muestra precio ni descuento", () => {
    render(<ProductCard product={{ ...product, status: "sold_out" }} />);
    expect(screen.getAllByText("Agotado").length).toBeGreaterThan(0);
    expect(screen.queryByText(/Precio:/)).not.toBeInTheDocument();
    expect(screen.queryByText("-15 %")).not.toBeInTheDocument();
  });
});
