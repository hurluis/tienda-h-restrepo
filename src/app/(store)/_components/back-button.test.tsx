import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { routes } from "@/shared/config/routes";

import { BackButton } from "./back-button";

const { back } = vi.hoisted(() => ({ back: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ back }) }));

const historyLength = (length: number) =>
  vi.spyOn(window.history, "length", "get").mockReturnValue(length);

/** Hace clic y dice si el componente frenó la navegación del navegador (jsdom no la implementa). */
function click(init: MouseEventInit = {}) {
  let prevented = false;
  document.addEventListener(
    "click",
    (event) => {
      prevented = event.defaultPrevented;
      event.preventDefault();
    },
    { once: true },
  );
  fireEvent.click(screen.getByRole("link", { name: "Volver" }), init);
  return prevented;
}

describe("BackButton", () => {
  it("con historial retrocede como el botón del navegador", () => {
    historyLength(3);
    render(<BackButton fallbackHref={routes.catalog()} />);
    expect(click()).toBe(true);
    expect(back).toHaveBeenCalledOnce();
  });

  it("sin historial (enlace directo) es un enlace normal a la página de arriba", () => {
    historyLength(1);
    render(<BackButton fallbackHref={routes.catalog()} />);
    expect(screen.getByRole("link", { name: "Volver" })).toHaveAttribute("href", routes.catalog());
    expect(click()).toBe(false);
    expect(back).not.toHaveBeenCalled();
  });

  it("con la Navigation API manda ella: sin página anterior de la tienda no retrocede, aunque el historial sea largo", () => {
    historyLength(5); // por ejemplo, venía de Google
    vi.stubGlobal("navigation", { canGoBack: false });
    render(<BackButton fallbackHref={routes.catalog()} />);
    expect(click()).toBe(false);
    expect(back).not.toHaveBeenCalled();
  });

  it("con la Navigation API y una página anterior de la tienda, retrocede", () => {
    historyLength(1);
    vi.stubGlobal("navigation", { canGoBack: true });
    render(<BackButton fallbackHref={routes.catalog()} />);
    expect(click()).toBe(true);
    expect(back).toHaveBeenCalledOnce();
  });

  it("con Ctrl o Cmd deja que el navegador abra el destino aparte", () => {
    historyLength(3);
    render(<BackButton fallbackHref={routes.catalog()} />);
    expect(click({ ctrlKey: true })).toBe(false);
    expect(back).not.toHaveBeenCalled();
  });
});
