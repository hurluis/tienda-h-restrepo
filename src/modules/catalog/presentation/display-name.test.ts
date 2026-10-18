import { describe, expect, it } from "vitest";

import { displayName } from "./display-name";

describe("displayName", () => {
  it("evita que 'B/N' se parta en dos líneas", () => {
    expect(displayName("Impresora láser B/N 40 ppm")).toBe("Impresora láser B/\u2060N 40 ppm");
    expect(displayName("Sin barras")).toBe("Sin barras");
  });
});
