import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { AdminProductListDto, AdminProductSummaryDto } from "../../application";

import type { ProductChangeState } from "./admin-form-state";
import { AdminProductList } from "./admin-product-list";

const item = (overrides: Partial<AdminProductSummaryDto>): AdminProductSummaryDto => ({
  id: "mf",
  reference: "MF-4501",
  slug: "mf-4501",
  name: "Multifuncional láser B/N",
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

const list: AdminProductListDto = {
  items: [
    item({}),
    item({
      id: "toner",
      reference: "TN-401",
      slug: "toner-tn-401",
      name: "Tóner negro",
      category: { id: "suministros", name: "Tóner y suministros" },
      price: 289_000,
      currentPrice: 245_700,
      promotion: {
        price: 245_700,
        startsOn: null,
        endsOn: "2026-10-31",
        status: "active",
        discountPercent: 15,
      },
    }),
    item({
      id: "oculto",
      reference: "HID-1",
      slug: "oculto",
      name: "Equipo oculto",
      status: "hidden",
      condition: "used",
    }),
  ],
  counts: { available: 2, sold_out: 0, hidden: 1 },
  onSaleCount: 1,
  categories: [
    { id: "multifuncionales", slug: "multifuncionales", name: "Multifuncionales" },
    { id: "suministros", slug: "suministros", name: "Tóner y suministros" },
  ],
  today: "2026-10-16",
};

const saved = vi.fn(
  async (_state: ProductChangeState, _formData: FormData): Promise<ProductChangeState> => ({
    status: "saved",
    error: null,
  }),
);

function renderList(changeAction = saved, initialQuery = {}) {
  render(
    <AdminProductList
      list={list}
      initialQuery={initialQuery}
      editHref={(id) => `/catalogo?producto=${id}`}
      newProductHref="/catalogo"
      bulkHref="/carrito"
      changeAction={changeAction}
    />,
  );
}

const rowOf = (name: string) => screen.getByRole("listitem", { name });
const kpi = (label: string) =>
  screen.getAllByRole("term").find((term) => term.textContent === label)?.nextElementSibling;
const sent = (action: typeof saved) =>
  Object.fromEntries((action.mock.lastCall?.[1] as FormData | undefined)?.entries() ?? []);

describe("lista de productos del panel (A7)", () => {
  it("muestra todos los productos, también los ocultos, y el resumen por estado", () => {
    renderList();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(kpi("Disponibles")).toHaveTextContent("2");
    expect(kpi("Ocultos")).toHaveTextContent("1");
    expect(kpi("Ofertas vigentes")).toHaveTextContent("1");
    expect(within(rowOf("Equipo oculto")).getByText("Oculto")).toBeInTheDocument();
    expect(within(rowOf("Tóner negro")).getByText(/Oferta hasta el 31 de oct/)).toBeInTheDocument();
  });

  it("busca por nombre o referencia sin tildes y guarda la búsqueda en la URL", async () => {
    renderList();
    await userEvent.type(screen.getByRole("searchbox"), "toner");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(rowOf("Tóner negro")).toBeInTheDocument();
    expect(window.location.search).toBe("?q=toner");
    await userEvent.clear(screen.getByRole("searchbox"));
    await userEvent.type(screen.getByRole("searchbox"), "hid-1");
    expect(rowOf("Equipo oculto")).toBeInTheDocument();
  });

  it("filtra por categoría, estado y condición, y sin resultados ofrece limpiar", async () => {
    renderList();
    await userEvent.selectOptions(screen.getByLabelText("Filtrar por estado"), "hidden");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    await userEvent.selectOptions(screen.getByLabelText("Filtrar por categoría"), "suministros");
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    await userEvent.click(screen.getByRole("button", { name: "Limpiar filtros" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    await userEvent.selectOptions(screen.getByLabelText("Filtrar por condición"), "used");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("abre con los filtros que traía la URL", () => {
    renderList(saved, { status: "hidden" });
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByLabelText("Filtrar por estado")).toHaveValue("hidden");
  });

  it("oculta y vuelve a mostrar con un botón (A3)", async () => {
    renderList();
    const visible = within(rowOf("Multifuncional láser B/⁠N")).getByRole("button", {
      name: "Visible",
    });
    expect(visible).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(visible);
    await vi.waitFor(() => expect(saved).toHaveBeenCalled());
    expect(sent(saved)).toEqual({ productId: "mf", change: "status", status: "hidden" });
    expect(
      await screen.findByText("Multifuncional láser B/N: Oculto de la tienda."),
    ).toBeInTheDocument();

    await userEvent.click(within(rowOf("Equipo oculto")).getByRole("button", { name: "Visible" }));
    await vi.waitFor(() => expect(sent(saved)).toMatchObject({ status: "available" }));
  });

  it("marca agotado o disponible (A4); un oculto no se puede agotar", async () => {
    renderList();
    await userEvent.click(within(rowOf("Tóner negro")).getByRole("button", { name: "Agotado" }));
    await vi.waitFor(() =>
      expect(sent(saved)).toEqual({ productId: "toner", change: "status", status: "sold_out" }),
    );
    expect(within(rowOf("Equipo oculto")).getByRole("button", { name: "Agotado" })).toBeDisabled();
  });

  it("destaca con un solo botón (A9)", async () => {
    renderList();
    await userEvent.click(within(rowOf("Tóner negro")).getByRole("button", { name: "Destacado" }));
    await vi.waitFor(() => expect(sent(saved)).toEqual({ productId: "toner", change: "feature" }));
    expect(
      within(rowOf("Equipo oculto")).getByRole("button", { name: "Destacado" }),
    ).toBeDisabled();
  });

  it("edita el precio en la misma fila y al guardar vuelve al botón", async () => {
    renderList();
    const row = rowOf("Tóner negro");
    await userEvent.click(
      within(row).getByRole("button", { name: /editar el precio de Tóner negro/ }),
    );
    const input = within(row).getByLabelText("Nuevo precio de Tóner negro");
    expect(input).toHaveFocus();
    await userEvent.clear(input);
    await userEvent.type(input, "299.000");
    await userEvent.click(within(row).getByRole("button", { name: "Guardar" }));
    await vi.waitFor(() =>
      expect(sent(saved)).toEqual({ productId: "toner", change: "price", price: "299.000" }),
    );
    expect(
      await within(row).findByRole("button", { name: /editar el precio/ }),
    ).toBeInTheDocument();
  });

  it("si el precio nuevo choca con la oferta, explica y ofrece quitarla o ajustarla (ADR-0014)", async () => {
    const conflict = vi.fn(
      async (_state: ProductChangeState, formData: FormData): Promise<ProductChangeState> =>
        formData.get("removePromotion") === "on"
          ? { status: "saved", error: null }
          : {
              status: "rejected",
              error: {
                code: "product.invalid",
                issues: [{ field: "promotion", code: "promotion.not_a_discount" }],
              },
            },
    );
    renderList(conflict);
    const row = rowOf("Tóner negro");
    await userEvent.click(within(row).getByRole("button", { name: /editar el precio/ }));
    const input = within(row).getByLabelText("Nuevo precio de Tóner negro");
    await userEvent.clear(input);
    await userEvent.type(input, "200000{Enter}");
    expect(await within(row).findByRole("alert")).toHaveTextContent(
      "La oferta debe quedar por debajo del precio normal.",
    );
    expect(within(row).getByRole("link", { name: "Ajustar la oferta" })).toHaveAttribute(
      "href",
      "/catalogo?producto=toner#oferta",
    );
    await userEvent.click(within(row).getByRole("button", { name: "Guardar y quitar la oferta" }));
    await vi.waitFor(() =>
      expect(sent(conflict)).toMatchObject({ price: "200000", removePromotion: "on" }),
    );
  });

  it("Escape o Cancelar cierran la edición del precio sin guardar", async () => {
    renderList();
    const row = rowOf("Tóner negro");
    await userEvent.click(within(row).getByRole("button", { name: /editar el precio/ }));
    await userEvent.keyboard("{Escape}");
    await userEvent.click(within(row).getByRole("button", { name: /editar el precio/ }));
    await userEvent.click(within(row).getByRole("button", { name: "Cancelar" }));
    expect(saved).not.toHaveBeenCalled();
  });

  it("si no se pudo guardar, lo dice en la fila", async () => {
    const failed = vi.fn(async (): Promise<ProductChangeState> => ({
      status: "failed",
      error: null,
    }));
    renderList(failed);
    await userEvent.click(within(rowOf("Tóner negro")).getByRole("button", { name: "Agotado" }));
    expect(await within(rowOf("Tóner negro")).findByRole("alert")).toHaveTextContent(
      /No se pudo guardar/,
    );
  });

  it("enlaza a crear, a descuentos y al editor de cada producto", () => {
    renderList();
    expect(screen.getByRole("link", { name: "Nuevo producto" })).toHaveAttribute(
      "href",
      "/catalogo",
    );
    expect(screen.getByRole("link", { name: "Descuento a varios" })).toHaveAttribute(
      "href",
      "/carrito",
    );
    expect(within(rowOf("Tóner negro")).getByRole("link", { name: "Editar" })).toHaveAttribute(
      "href",
      "/catalogo?producto=toner",
    );
  });
});
