import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { type CatalogQuery, EMPTY_CATALOG_QUERY } from "../application";

import { CatalogFilters, FilterOption, FiltersSheet, SortSelect } from "./filter-controls";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

// jsdom no implementa <dialog> modal; la hoja solo necesita abrir y cerrar.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false;
};

/** El servidor todavía no responde: la consulta de la página sigue siendo `query`. */
function Filters({ query = EMPTY_CATALOG_QUERY }: { query?: CatalogQuery }) {
  return (
    <CatalogFilters query={query}>
      <FiltersSheet total={3}>
        <FilterOption filter={{ kind: "condition", condition: "used" }} count={4}>
          Importada de segunda
        </FilterOption>
        <FilterOption filter={{ kind: "category", slug: "impresoras" }} count={2}>
          Impresoras
        </FilterOption>
        <FilterOption filter={{ kind: "onSale" }} count={5}>
          En oferta
        </FilterOption>
      </FiltersSheet>
      <SortSelect
        options={[
          { value: "relevance", label: "Más relevantes" },
          { value: "price_asc", label: "Menor precio" },
        ]}
      />
    </CatalogFilters>
  );
}

const box = (name: string) =>
  screen.getByRole("checkbox", { name: new RegExp(name), hidden: true });

describe("filtros del catálogo con señal lenta (C4, C13, C20)", () => {
  beforeEach(() => push.mockReset());

  it("dos casillas seguidas suman sus filtros aunque no haya llegado la primera respuesta", async () => {
    render(<Filters />);
    await userEvent.click(box("Importada de segunda"));
    await userEvent.click(box("Impresoras"));
    expect(push.mock.calls.map(([href]) => href)).toEqual([
      "/catalogo?condicion=used",
      "/catalogo/impresoras?condicion=used",
    ]);
    expect(box("Importada de segunda")).toBeChecked();
    expect(box("Impresoras")).toBeChecked();
    expect(screen.getByRole("button", { name: /^Filtros/ })).toHaveTextContent("2");
  });

  it("cambiar el orden conserva un filtro pendiente, y viceversa", async () => {
    render(<Filters />);
    await userEvent.click(box("En oferta"));
    await userEvent.selectOptions(screen.getByLabelText("Ordenar por"), "price_asc");
    await userEvent.click(box("Importada de segunda"));
    expect(push.mock.calls.map(([href]) => href)).toEqual([
      "/catalogo?oferta=1",
      "/catalogo?oferta=1&orden=price_asc",
      "/catalogo?condicion=used&oferta=1&orden=price_asc",
    ]);
    expect(screen.getByLabelText("Ordenar por")).toHaveValue("price_asc");
  });

  it("al llegar otra consulta en la URL, el borrador vuelve a ser esa", async () => {
    const { rerender } = render(<Filters />);
    await userEvent.click(box("Importada de segunda"));
    rerender(<Filters query={{ ...EMPTY_CATALOG_QUERY, onSale: true }} />);
    expect(box("Importada de segunda")).not.toBeChecked();
    expect(box("En oferta")).toBeChecked();
  });

  it("'Limpiar' quita los filtros y conserva el orden", async () => {
    render(<Filters query={{ ...EMPTY_CATALOG_QUERY, onSale: true, sort: "price_asc" }} />);
    await userEvent.click(screen.getByRole("button", { name: "Limpiar", hidden: true }));
    expect(push).toHaveBeenLastCalledWith("/catalogo?orden=price_asc", { scroll: false });
    expect(box("En oferta")).not.toBeChecked();
  });
});
