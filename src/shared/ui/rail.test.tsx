import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Rail } from "./rail";

/** Medidas del carrusel en estas pruebas: jsdom no hace layout. */
const sizes = { scrollWidth: 1000, clientWidth: 400 };
let scrollTo: ReturnType<typeof vi.fn>;
let scrollBy: ReturnType<typeof vi.fn>;

beforeEach(() => {
  sizes.scrollWidth = 1000;
  sizes.clientWidth = 400;
  scrollTo = vi.fn();
  scrollBy = vi.fn();
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query }));
  // El observador real avisa al empezar a mirar; aquí se simula igual.
  vi.stubGlobal(
    "ResizeObserver",
    class implements ResizeObserver {
      constructor(private readonly callback: ResizeObserverCallback) {}
      observe() {
        this.callback([], this);
      }
      unobserve() {}
      disconnect() {}
    },
  );
  Object.defineProperty(HTMLElement.prototype, "scrollTo", { value: scrollTo, configurable: true });
  Object.defineProperty(HTMLElement.prototype, "scrollBy", { value: scrollBy, configurable: true });
  Object.defineProperty(HTMLElement.prototype, "scrollWidth", {
    get: () => sizes.scrollWidth,
    configurable: true,
  });
  Object.defineProperty(HTMLElement.prototype, "clientWidth", {
    get: () => sizes.clientWidth,
    configurable: true,
  });
});

afterEach(() => {
  for (const property of ["scrollTo", "scrollBy", "scrollWidth", "clientWidth"]) {
    Reflect.deleteProperty(HTMLElement.prototype, property);
  }
});

const renderRail = () =>
  render(
    <Rail label="Relacionados">
      <p>Uno</p>
      <p>Dos</p>
      <p>Tres</p>
    </Rail>,
  );
const track = () => screen.getByRole("list", { name: "Relacionados" });
const scrollAt = (left: number) =>
  Object.defineProperty(track(), "scrollLeft", { value: left, configurable: true });

describe("Rail", () => {
  it("si todo cabe no hay nada que recorrer: sin flechas", () => {
    sizes.scrollWidth = 400;
    renderRail();
    expect(screen.queryByRole("button", { name: "Anterior" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Siguiente" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("si desborda, las flechas avanzan un 80 % del ancho visible", async () => {
    renderRail();
    scrollAt(200);
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 320, behavior: "smooth" });
    await userEvent.click(screen.getByRole("button", { name: "Anterior" }));
    expect(scrollBy).toHaveBeenLastCalledWith({ left: -320, behavior: "smooth" });
  });

  it("sin tope: pasado el final vuelve al inicio y antes del inicio va al final", async () => {
    renderRail();
    scrollAt(600); // 1000 - 400: ya está en el último producto
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, behavior: "smooth" });

    scrollAt(0);
    await userEvent.click(screen.getByRole("button", { name: "Anterior" }));
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 600, behavior: "smooth" });
  });

  it("se maneja con teclado: Tab llega a las flechas y Enter las acciona", async () => {
    renderRail();
    scrollAt(200);
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Anterior" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Siguiente" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 320, behavior: "smooth" });
  });

  it("con movimiento reducido el desplazamiento es inmediato", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: true, media: query }));
    renderRail();
    scrollAt(0);
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 320, behavior: "auto" });
  });
});
