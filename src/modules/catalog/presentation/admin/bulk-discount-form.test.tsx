import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { AdminProductSummaryDto } from "../../application";

import type { BulkState } from "./admin-form-state";
import { BulkDiscountForm } from "./bulk-discount-form";

const item = (overrides: Partial<AdminProductSummaryDto>): AdminProductSummaryDto => ({
  id: "mf",
  reference: "MF-4501",
  slug: "mf-4501",
  name: "Multifuncional láser",
  category: { id: "multifuncionales", name: "Multifuncionales" },
  condition: "new",
  status: "available",
  image: { src: "/a.webp", alt: "" },
  price: 15_900_000,
  currentPrice: 15_900_000,
  promotion: null,
  featured: null,
  financing: { accepted: false, note: "" },
  ...overrides,
});

const products = [
  item({}),
  item({ id: "barato", reference: "BAR-1", name: "Repuesto barato", price: 1_000 }),
  item({ id: "oculto", reference: "HID-1", name: "Equipo oculto", status: "hidden" }),
  item({
    id: "toner",
    reference: "TN-401",
    name: "Tóner negro",
    category: { id: "suministros", name: "Tóner y suministros" },
    price: 289_000,
  }),
];

const categories = [
  { id: "multifuncionales", slug: "multifuncionales", name: "Multifuncionales" },
  { id: "suministros", slug: "suministros", name: "Tóner y suministros" },
];

const done = vi.fn(async (_state: BulkState, formData: FormData): Promise<BulkState> => ({
  status: "done",
  operation: formData.get("operation") === "remove" ? "remove" : "apply",
  result: {
    changed: 2,
    skipped: [
      {
        id: "barato",
        reference: "BAR-1",
        name: "Repuesto barato",
        reason: { code: "promotion.not_a_discount" },
      },
    ],
  },
  error: null,
}));

function renderForm(action = done) {
  render(
    <BulkDiscountForm
      products={products}
      categories={categories}
      today="2026-10-16"
      action={action}
      listHref="/catalogo"
    />,
  );
}

const preview = () => screen.getByRole("region", { name: "Vista previa" });
const sent = () =>
  [...(done.mock.lastCall?.[1].entries() ?? [])].map(([key, value]) => [key, String(value)]);

describe("descuento a varios productos (A13)", () => {
  it("a una categoría: muestra antes de aplicar el precio que quedará en cada producto visible", async () => {
    renderForm();
    expect(
      within(preview()).getByText("El descuento se aplicará a 2 de 2 productos."),
    ).toBeInTheDocument();
    expect(within(preview()).getByText("$ 14.310.000")).toBeInTheDocument();
    expect(within(preview()).queryByText(/Equipo oculto/)).not.toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText("Descuento (%)"));
    await userEvent.type(screen.getByLabelText("Descuento (%)"), "1");
    expect(
      within(preview()).getByText("El descuento se aplicará a 1 de 2 productos."),
    ).toBeInTheDocument();
    expect(
      within(preview()).getByText(/No se aplicará: La oferta debe quedar por debajo/),
    ).toBeInTheDocument();
  });

  it("aplica el descuento a la categoría y dice cuáles omitió y por qué", async () => {
    renderForm();
    await userEvent.click(screen.getByRole("button", { name: "Aplicar descuento" }));
    await vi.waitFor(() => expect(done).toHaveBeenCalled());
    expect(sent()).toEqual([
      ["target", "category"],
      ["categoryId", "multifuncionales"],
      ["discountKind", "percentage"],
      ["discountValue", "10"],
      ["endsOn", "2026-10-23"],
      ["startsOn", ""],
      ["operation", "apply"],
    ]);
    expect(await screen.findByText("Descuento aplicado a 2 productos.")).toBeInTheDocument();
    expect(
      screen.getByText("Ref. BAR-1 (Repuesto barato): con ese descuento el precio no baja."),
    ).toBeInTheDocument();
  });

  it("a una selección: busca, marca y quita las ofertas de los elegidos", async () => {
    renderForm();
    await userEvent.click(screen.getByLabelText("Los que elija"));
    await userEvent.click(screen.getByLabelText(/Tóner negro/));
    await userEvent.type(screen.getByLabelText("Buscar por nombre o referencia"), "oculto");
    await userEvent.click(screen.getByLabelText(/Equipo oculto/));
    expect(screen.getByText("Elegidos: 2 productos")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Quitar las ofertas" }));
    await vi.waitFor(() => expect(done).toHaveBeenCalled());
    const fields = sent();
    expect(fields).toContainEqual(["target", "selection"]);
    expect(fields).toContainEqual(["operation", "remove"]);
    expect(
      fields
        .filter(([key]) => key === "productIds")
        .map(([, id]) => id)
        .sort(),
    ).toEqual(["oculto", "toner"]);
    expect(await screen.findByText("Se quitó la oferta de 2 productos.")).toBeInTheDocument();
  });

  it("si el descuento no se puede aplicar a ninguno, lo explica", async () => {
    const rejected = vi.fn(async (): Promise<BulkState> => ({
      status: "rejected",
      operation: "apply",
      result: null,
      error: { code: "bulk.no_products" },
    }));
    renderForm(rejected);
    await userEvent.click(screen.getByRole("button", { name: "Aplicar descuento" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/No hay productos para cambiar/);
  });
});
