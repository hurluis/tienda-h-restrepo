import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PriceTag } from "./price-tag";

const regular = {
  amount: 289_000,
  regularAmount: 289_000,
  onSale: false,
  savings: 0,
  discountPercent: 0,
  offerEndsOn: null,
};

describe("PriceTag", () => {
  it("muestra el precio normal sin datos de oferta", () => {
    render(<PriceTag price={regular} />);
    expect(screen.getByText("Precio: $ 289.000")).toBeInTheDocument();
    expect(screen.queryByText(/Ahorras/)).not.toBeInTheDocument();
  });

  it("con oferta muestra precio anterior, ahorro y fecha de fin (requisitos C17 y C18)", () => {
    render(
      <PriceTag
        price={{
          ...regular,
          amount: 245_700,
          onSale: true,
          savings: 43_300,
          discountPercent: 15,
          offerEndsOn: "2026-10-31",
        }}
        size="detail"
      />,
    );
    expect(screen.getByText("Precio: $ 245.700")).toBeInTheDocument();
    expect(screen.getByLabelText("Precio anterior: $ 289.000")).toBeInTheDocument();
    expect(screen.getByText("Ahorras $ 43.300")).toBeInTheDocument();
    expect(screen.getByText("Oferta hasta el 31 de octubre")).toBeInTheDocument();
  });
});
