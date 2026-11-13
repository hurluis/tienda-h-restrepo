import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { VariantGroupDto } from "../../application";
import { readVariantRequest } from "./variant-form-data";
import type { VariantState } from "./variant-form-state";
import { VariantGroupManager } from "./variant-group-manager";

const group: VariantGroupDto = {
  id: "g",
  name: "Resmas",
  dimensions: ["Tamaño"],
  createdOn: "2026-11-13",
  products: [
    {
      id: "a",
      reference: "PAP-01",
      slug: "resma-carta",
      name: "Resma Carta",
      status: "available",
      options: { Tamaño: "Carta" },
      position: 0,
    },
    {
      id: "b",
      reference: "PAP-02",
      slug: "resma-oficio",
      name: "Resma Oficio",
      status: "available",
      options: { Tamaño: "Oficio" },
      position: 1,
    },
  ],
};
const action = vi.fn(async (_state: VariantState, _data: FormData): Promise<VariantState> => ({
  status: "saved",
  error: null,
}));
const submitted = () => readVariantRequest(action.mock.lastCall![1]);

function edit() {
  render(<VariantGroupManager groups={[group]} action={action} />);
  return within(screen.getByRole("region", { name: "Resmas" }));
}

describe("el dueño edita grupos de variantes", () => {
  it("agrega una dimensión con valores para todos y guarda en el nuevo orden", async () => {
    const view = edit();
    await userEvent.click(view.getByRole("button", { name: "Agregar dimensión" }));
    await userEvent.type(view.getByLabelText("Dimensión 2"), "Color");
    await userEvent.type(view.getByLabelText("Color · PAP-01"), "Blanco");
    await userEvent.type(view.getByLabelText("Color · PAP-02"), "Marfil");
    await userEvent.click(view.getByRole("button", { name: "Subir PAP-02" }));
    await userEvent.click(view.getByRole("button", { name: "Guardar grupo" }));
    await vi.waitFor(() => expect(action).toHaveBeenCalledOnce());
    expect(submitted()).toEqual({
      operation: "save",
      input: {
        id: "g",
        name: "Resmas",
        dimensions: ["Tamaño", "Color"],
        variants: [
          { productId: "b", options: { Tamaño: "Oficio", Color: "Marfil" } },
          { productId: "a", options: { Tamaño: "Carta", Color: "Blanco" } },
        ],
      },
    });
  });

  it("quitar una dimensión conserva los valores de las dimensiones que quedan", async () => {
    const withColor = {
      ...group,
      dimensions: ["Color", "Tamaño"],
      products: group.products.map((product) => ({
        ...product,
        options: { ...product.options, Color: "Blanco" },
      })),
    };
    render(<VariantGroupManager groups={[withColor]} action={action} />);
    const view = within(screen.getByRole("region", { name: "Resmas" }));
    await userEvent.click(view.getByRole("button", { name: "Quitar dimensión 1" }));
    await userEvent.click(view.getByRole("button", { name: "Guardar grupo" }));
    await vi.waitFor(() => expect(action).toHaveBeenCalledOnce());
    expect(submitted()).toEqual({
      operation: "save",
      input: {
        id: "g",
        name: "Resmas",
        dimensions: ["Tamaño"],
        variants: [
          { productId: "a", options: { Tamaño: "Carta" } },
          { productId: "b", options: { Tamaño: "Oficio" } },
        ],
      },
    });
  });

  it("quitar un miembro envía solo los restantes y borrar identifica solo el grupo", async () => {
    const view = edit();
    await userEvent.click(view.getByRole("button", { name: "Quitar PAP-01 del grupo" }));
    await userEvent.click(view.getByRole("button", { name: "Guardar grupo" }));
    await vi.waitFor(() => expect(action).toHaveBeenCalledOnce());
    expect(submitted()).toMatchObject({
      operation: "save",
      input: { variants: [{ productId: "b", options: { Tamaño: "Oficio" } }] },
    });
    action.mockClear();
    await userEvent.click(view.getByRole("button", { name: "Borrar grupo" }));
    await vi.waitFor(() => expect(action).toHaveBeenCalledOnce());
    expect(submitted()).toEqual({ operation: "delete", groupId: "g" });
  });

  it("no permite quitar la única dimensión ni agregar más de tres", async () => {
    const view = edit();
    expect(view.getByRole("button", { name: "Quitar dimensión 1" })).toBeDisabled();
    await userEvent.click(view.getByRole("button", { name: "Agregar dimensión" }));
    await userEvent.click(view.getByRole("button", { name: "Agregar dimensión" }));
    expect(view.queryByRole("button", { name: "Agregar dimensión" })).not.toBeInTheDocument();
  });
});
