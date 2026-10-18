import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { ProductDetailDto } from "../application";

import { ProductDetail } from "./product-detail";

const product: ProductDetailDto = {
  id: "mf",
  slug: "mf-4501-cn",
  reference: "MF-4501-CN",
  name: "Multifuncional láser",
  category: { slug: "multifuncionales", name: "Multifuncionales" },
  condition: "like_new",
  isUniquePiece: true,
  status: "available",
  image: { src: "/a.webp", alt: "a" },
  images: [{ src: "/a.webp", alt: "a" }],
  price: {
    amount: 245_700,
    regularAmount: 289_000,
    onSale: true,
    savings: 43_300,
    discountPercent: 15,
    offerEndsOn: "2026-10-31",
  },
  financing: { accepted: true, note: "" },
  description: "Equipo reacondicionado.",
  highlights: [],
  specifications: [{ label: "Velocidad", value: "45 ppm" }],
  conditionNotes: "Contador: 38.200 páginas.",
  maxOrderQuantity: 1,
  alternatives: [],
  related: [],
};

describe("ProductDetail", () => {
  it("un equipo como nuevo muestra su estado y la nota de financiamiento por defecto (C14, C19)", () => {
    render(<ProductDetail product={product} action={<button type="button">Pedir</button>} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Multifuncional láser" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Estado del equipo: Como nuevo")).toBeInTheDocument();
    expect(screen.getByText("Contador: 38.200 páginas.")).toBeInTheDocument();
    expect(screen.getByText("Consulta las condiciones por WhatsApp.")).toBeInTheDocument();
    expect(screen.getByText("Disponible: 1 unidad")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pedir" })).toBeInTheDocument();
  });

  it("agotado explica qué hacer y no muestra precio", () => {
    render(<ProductDetail product={{ ...product, status: "sold_out" }} action={null} />);
    expect(screen.getByText(/Este equipo ya se vendió/)).toBeInTheDocument();
    expect(screen.queryByText(/Precio:/)).not.toBeInTheDocument();
  });

  it("un equipo nuevo no muestra el recuadro de estado", () => {
    render(
      <ProductDetail
        product={{ ...product, condition: "new", isUniquePiece: false }}
        action={null}
      />,
    );
    expect(screen.queryByText(/Estado del equipo/)).not.toBeInTheDocument();
  });
});
