import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Analytics } from "./analytics";

vi.mock("next/script", () => ({
  default: ({ src, id, children }: { src?: string; id?: string; children?: string }) => (
    <script data-src={src} data-id={id}>
      {children}
    </script>
  ),
}));

describe("Analytics", () => {
  it("carga gtag con el identificador sin esperar la aceptación de los documentos", () => {
    const { container } = render(<Analytics measurementId="G-AB12CD34EF" />);
    const scripts = [...container.querySelectorAll("script")];
    expect(scripts[0]?.dataset.src).toBe(
      "https://www.googletagmanager.com/gtag/js?id=G-AB12CD34EF",
    );
    expect(scripts[1]?.textContent).toContain('gtag("config","G-AB12CD34EF")');
  });
});
