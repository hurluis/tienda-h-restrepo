import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Analytics } from "./analytics";
import {
  CURRENT_LEGAL_VERSIONS,
  LEGAL_CONSENT_COOKIE,
  legalConsentValue,
} from "./legal-consent-cookie";

vi.mock("next/script", () => ({
  default: ({ src, id, children }: { src?: string; id?: string; children?: string }) => (
    <script data-src={src} data-id={id}>
      {children}
    </script>
  ),
}));

afterEach(() => {
  document.cookie = `${LEGAL_CONSENT_COOKIE}=; Max-Age=0; Path=/`;
});

describe("Analytics", () => {
  it("no carga nada antes de aceptar los documentos legales", () => {
    const { container } = render(<Analytics measurementId="G-AB12CD34EF" />);
    expect(container.querySelector("script")).toBeNull();
  });

  it("después de aceptar carga gtag con el identificador", () => {
    document.cookie = `${LEGAL_CONSENT_COOKIE}=${legalConsentValue(CURRENT_LEGAL_VERSIONS)}; Path=/`;
    const { container } = render(<Analytics measurementId="G-AB12CD34EF" />);
    const scripts = [...container.querySelectorAll("script")];
    expect(scripts[0]?.dataset.src).toBe(
      "https://www.googletagmanager.com/gtag/js?id=G-AB12CD34EF",
    );
    expect(scripts[1]?.textContent).toContain('gtag("config","G-AB12CD34EF")');
  });
});
