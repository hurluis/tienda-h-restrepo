import { describe, expect, it } from "vitest";

import { STORE } from "./store";
import { storeStatusAt } from "./store-hours";

// Bogotá es UTC-5 todo el año.
const at = (iso: string) => storeStatusAt(new Date(iso), STORE.schedule);

describe("estado de la tienda en hora de Colombia", () => {
  it("abre entre semana de 8:00 a. m. a 6:00 p. m.", () => {
    expect(at("2026-10-16T13:00:00Z")).toEqual({
      open: true,
      text: "Abierto ahora, hasta las 6:00 p. m.",
    });
    expect(at("2026-10-16T12:59:00Z").open).toBe(false);
    expect(at("2026-10-16T23:00:00Z").open).toBe(false);
  });

  it("el sábado cierra a la 1:00 p. m. y el domingo no abre", () => {
    expect(at("2026-10-17T17:59:00Z").text).toBe("Abierto ahora, hasta las 1:00 p. m.");
    expect(at("2026-10-17T18:00:00Z").open).toBe(false);
    expect(at("2026-10-18T15:00:00Z")).toEqual({ open: false, text: "Cerrado ahora" });
  });
});
