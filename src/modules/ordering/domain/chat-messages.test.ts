import { describe, expect, it } from "vitest";

import {
  composeAvailabilityQuestion,
  composeContactMessage,
  composeSearchQuestion,
} from "./chat-messages";

describe("mensajes de WhatsApp", () => {
  it("saludo general desde la web", () => {
    expect(composeContactMessage("Tienda")).toBe(
      "Hola, vengo de la página web de Tienda y quiero más información.",
    );
  });

  it("pregunta por un agotado con referencia y enlace", () => {
    expect(
      composeAvailabilityQuestion(
        { name: "Impresora", reference: "IL-4001", url: "https://x.co/producto/il" },
        "Tienda",
      ),
    ).toBe(
      "Hola, vengo de la página web de Tienda. Vi que Impresora (Ref: IL-4001) aparece agotado. ¿Tienen otro igual o similar?\nhttps://x.co/producto/il",
    );
  });

  it("búsqueda sin resultados, con o sin texto", () => {
    expect(composeSearchQuestion(" toner 85a ", "Tienda")).toContain("Busco toner 85a y no lo");
    expect(composeSearchQuestion("", "Tienda")).toContain("Busco un equipo y no lo");
  });
});
