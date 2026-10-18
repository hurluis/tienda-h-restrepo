import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Toaster } from "@/shared/ui/toast";

import type { CartActionState } from "./cart-action-state";
import { useCartToast } from "./use-cart-toast";

function Probe({ state }: { state: CartActionState }) {
  useCartToast(state);
  return <Toaster />;
}

describe("useCartToast", () => {
  it("no avisa nada antes de la primera respuesta", () => {
    render(<Probe state={{ status: "idle", message: "" }} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("al agregar avisa con el enlace 'Ver carrito'", async () => {
    await act(async () => {
      render(<Probe state={{ status: "added", message: "Agregado al carrito" }} />);
    });
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Agregado al carrito");
    expect(screen.getByRole("link", { name: "Ver carrito" })).toHaveAttribute("href", "/carrito");
  });

  it("con error avisa sin enlace, y repite el aviso si llega la misma respuesta otra vez", () => {
    vi.useFakeTimers();
    const error: CartActionState = { status: "error", message: "Este producto se agotó." };
    const { rerender } = render(<Probe state={error} />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Este producto se agotó.");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(3_300));
    expect(status).toBeEmptyDOMElement();
    // Cada respuesta del servidor es un objeto nuevo, aunque diga lo mismo.
    rerender(<Probe state={{ ...error }} />);
    expect(status).toHaveTextContent("Este producto se agotó.");
    vi.useRealTimers();
  });
});
