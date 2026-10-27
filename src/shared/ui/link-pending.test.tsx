import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LinkPending } from "./link-pending";

const { status } = vi.hoisted(() => ({ status: { pending: false } }));
vi.mock("next/link", () => ({ useLinkStatus: () => status }));

describe("LinkPending", () => {
  beforeEach(() => {
    status.pending = false;
  });

  it("sin navegación en curso no marca nada y está oculto para los lectores de pantalla", () => {
    const { container } = render(<LinkPending />);
    const hint = container.querySelector("span");
    expect(hint).toHaveAttribute("aria-hidden", "true");
    expect(hint).not.toHaveAttribute("data-pending");
  });

  it("mientras la página destino llega se marca como pendiente", () => {
    status.pending = true;
    const { container } = render(<LinkPending />);
    expect(container.querySelector("span")).toHaveAttribute("data-pending");
  });
});
