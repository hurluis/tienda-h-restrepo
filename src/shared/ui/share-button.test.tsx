import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ShareButton } from "./share-button";

const { showToast } = vi.hoisted(() => ({ showToast: vi.fn() }));
vi.mock("./toast", () => ({ showToast }));

const url = `${window.location.origin}${window.location.pathname}`;

function stub(name: "share" | "clipboard", value: unknown) {
  Object.defineProperty(navigator, name, { value, configurable: true });
}

afterEach(() => {
  stub("share", undefined);
  stub("clipboard", undefined);
  showToast.mockReset();
});

describe("ShareButton", () => {
  it("abre el menú del sistema con la URL sin parámetros", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    stub("share", share);
    render(<ShareButton title="Guillotina" />);
    fireEvent.click(screen.getByRole("button", { name: "Compartir" }));
    await waitFor(() => expect(share).toHaveBeenCalledWith({ title: "Guillotina", url }));
    expect(showToast).not.toHaveBeenCalled();
  });

  it("cerrar el menú no muestra error", async () => {
    stub("share", vi.fn().mockRejectedValue(new DOMException("cancelado", "AbortError")));
    render(<ShareButton title="Guillotina" />);
    fireEvent.click(screen.getByRole("button", { name: "Compartir" }));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(showToast).not.toHaveBeenCalled();
  });

  it("sin menú del sistema copia el enlace y lo avisa", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    stub("clipboard", { writeText });
    render(<ShareButton title="Guillotina" />);
    fireEvent.click(screen.getByRole("button", { name: "Compartir" }));
    await waitFor(() => expect(showToast).toHaveBeenCalledWith("Enlace copiado"));
    expect(writeText).toHaveBeenCalledWith(url);
  });

  it("si no puede copiar, lo dice", async () => {
    stub("clipboard", { writeText: vi.fn().mockRejectedValue(new Error("negado")) });
    render(<ShareButton title="Guillotina" />);
    fireEvent.click(screen.getByRole("button", { name: "Compartir" }));
    await waitFor(() => expect(showToast).toHaveBeenCalledWith("No se pudo copiar el enlace"));
  });
});
