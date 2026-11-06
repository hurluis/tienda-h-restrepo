import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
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
      {/* Panel lateral del escritorio: fuera de la hoja, aplica al instante. */}
      <aside aria-label="Lateral">
        <FilterOption filter={{ kind: "financing" }} count={1}>
          Con financiamiento
        </FilterOption>
      </aside>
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
const hiddenButton = (name: string | RegExp) => screen.getByRole("button", { name, hidden: true });
const openSheet = () => userEvent.click(screen.getByRole("button", { name: /^Filtros/ }));

describe("filtros del panel lateral con señal lenta (C4, C13, C20)", () => {
  beforeEach(() => push.mockReset());

  it("dos casillas seguidas suman sus filtros aunque no haya llegado la primera respuesta", async () => {
    render(<Filters />);
    await userEvent.click(box("Con financiamiento"));
    await userEvent.selectOptions(screen.getByLabelText("Ordenar por"), "price_asc");
    expect(push.mock.calls.map(([href]) => href)).toEqual([
      "/catalogo?financiamiento=1",
      "/catalogo?financiamiento=1&orden=price_asc",
    ]);
    expect(screen.getByLabelText("Ordenar por")).toHaveValue("price_asc");
  });

  it("al llegar otra consulta en la URL, el borrador vuelve a ser esa", async () => {
    const { rerender } = render(<Filters />);
    await userEvent.click(box("Con financiamiento"));
    rerender(<Filters query={{ ...EMPTY_CATALOG_QUERY, onSale: true }} />);
    expect(box("Con financiamiento")).not.toBeChecked();
    // La hoja cerrada toma la consulta nueva al abrirse.
    await openSheet();
    expect(box("En oferta")).toBeChecked();
  });
});

describe("hoja de filtros del celular: borrador hasta 'Ver resultados'", () => {
  beforeEach(() => push.mockReset());

  it("marcar y desmarcar casillas no navega", async () => {
    render(<Filters />);
    await openSheet();
    await userEvent.click(box("Importada de segunda"));
    await userEvent.click(box("Impresoras"));
    await userEvent.click(box("En oferta"));
    await userEvent.click(box("Impresoras"));
    expect(box("Importada de segunda")).toBeChecked();
    expect(box("Impresoras")).not.toBeChecked();
    expect(box("En oferta")).toBeChecked();
    expect(push).not.toHaveBeenCalled();
    // El botón "Filtros" sigue mostrando los filtros vigentes, no el borrador.
    expect(screen.getByRole("button", { name: /^Filtros/ })).not.toHaveTextContent("2");
  });

  it("'Ver resultados' aplica el borrador en una sola navegación y cierra la hoja", async () => {
    render(<Filters />);
    await openSheet();
    await userEvent.click(box("Importada de segunda"));
    await userEvent.click(box("Impresoras"));
    await userEvent.click(hiddenButton("Ver resultados"));
    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith("/catalogo/impresoras?condicion=used", { scroll: false });
    expect(screen.getByRole("dialog", { hidden: true })).not.toHaveAttribute("open");
    expect(screen.getByRole("button", { name: /^Filtros/ })).toHaveTextContent("2");
  });

  it("con los mismos filtros vigentes el botón muestra el total y solo cierra", async () => {
    render(<Filters />);
    await openSheet();
    await userEvent.click(hiddenButton("Ver 3 resultados"));
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { hidden: true })).not.toHaveAttribute("open");
  });

  it("'Limpiar' vacía el borrador, conserva el orden y no navega hasta 'Ver resultados'", async () => {
    render(<Filters query={{ ...EMPTY_CATALOG_QUERY, onSale: true, sort: "price_asc" }} />);
    await openSheet();
    await userEvent.click(hiddenButton("Limpiar"));
    expect(box("En oferta")).not.toBeChecked();
    expect(push).not.toHaveBeenCalled();
    await userEvent.click(hiddenButton("Ver resultados"));
    expect(push).toHaveBeenCalledOnce();
    expect(push).toHaveBeenCalledWith("/catalogo?orden=price_asc", { scroll: false });
  });

  it("cerrar con la X o el fondo descarta el borrador y al reabrir parte de lo vigente", async () => {
    render(<Filters query={{ ...EMPTY_CATALOG_QUERY, onSale: true }} />);
    await openSheet();
    await userEvent.click(box("Importada de segunda"));
    await userEvent.click(box("En oferta"));
    await userEvent.click(hiddenButton("Cerrar filtros"));
    expect(screen.getByRole("dialog", { hidden: true })).not.toHaveAttribute("open");
    await openSheet();
    expect(box("Importada de segunda")).not.toBeChecked();
    expect(box("En oferta")).toBeChecked();
    // Fondo (clic sobre el propio <dialog>).
    await userEvent.click(box("Importada de segunda"));
    await userEvent.click(screen.getByRole("dialog", { hidden: true }));
    await openSheet();
    expect(box("Importada de segunda")).not.toBeChecked();
    expect(push).not.toHaveBeenCalled();
  });

  it("Escape descarta el borrador", async () => {
    render(<Filters />);
    await openSheet();
    await userEvent.click(box("En oferta"));
    // jsdom no cierra con Escape: se simula el evento que el navegador dispara y su cierre.
    const dialog = screen.getByRole("dialog", { hidden: true }) as HTMLDialogElement;
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    dialog.close();
    await openSheet();
    expect(box("En oferta")).not.toBeChecked();
    expect(push).not.toHaveBeenCalled();
  });
});

describe("página oculta y vuelta a mostrar con 'Atrás'", () => {
  beforeEach(() => push.mockReset());

  it("descarta el borrador del panel lateral al ocultarse", async () => {
    const page = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <Filters />
      </Activity>
    );
    const { rerender } = render(page("visible"));
    await userEvent.click(box("Con financiamiento"));
    expect(box("Con financiamiento")).toBeChecked();
    rerender(page("hidden"));
    rerender(page("visible"));
    expect(box("Con financiamiento")).not.toBeChecked();
  });
});
