import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { routes } from "@/shared/config/routes";

import { Breadcrumbs } from "./breadcrumbs";

vi.mock("@/server/site", () => ({ siteUrl: () => "https://tienda.test" }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ back: vi.fn() }) }));

describe("Breadcrumbs", () => {
  it("la flecha Volver lleva a la miga anterior y la página actual no es un enlace", () => {
    render(
      <Breadcrumbs
        items={[
          { label: "Inicio", href: routes.home() },
          { label: "Catálogo", href: routes.catalog() },
          { label: "MF-4501" },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "Volver" })).toHaveAttribute("href", routes.catalog());
    const crumbs = within(screen.getByRole("navigation", { name: "Ruta" }));
    expect(crumbs.getByRole("link", { name: "Inicio" })).toHaveAttribute("href", routes.home());
    expect(crumbs.getByText("MF-4501").closest("li")).toHaveAttribute("aria-current", "page");
    expect(crumbs.queryByRole("link", { name: "MF-4501" })).not.toBeInTheDocument();
  });

  it("desde una página de primer nivel Volver lleva al inicio", () => {
    render(
      <Breadcrumbs items={[{ label: "Inicio", href: routes.home() }, { label: "Carrito" }]} />,
    );
    expect(screen.getByRole("link", { name: "Volver" })).toHaveAttribute("href", routes.home());
  });

  it("sin ninguna miga con enlace no hay a dónde volver", () => {
    render(<Breadcrumbs items={[{ label: "Solo" }]} />);
    expect(screen.queryByRole("link", { name: "Volver" })).not.toBeInTheDocument();
  });
});
