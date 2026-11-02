import { describe, expect, it } from "vitest";

import { unwrap } from "@/shared/kernel";

import { aLine, tonerOnOffer } from "../testing/builders";

import { placeOrder } from "./order";
import { composeOrderMessage } from "./order-message";

const order = (lines = [aLine(), aLine(tonerOnOffer, 2)]) => unwrap(placeOrder(lines));

describe("composeOrderMessage (sección 2.3)", () => {
  it("incluye por producto nombre, referencia, condición, cantidad, precio y financiamiento, sin enlace (ADR-0019)", () => {
    expect(composeOrderMessage(order(), "Jorge H. Restrepo")).toBe(
      [
        "Hola, vengo de la página web de Jorge H. Restrepo y quiero hacer este pedido:",
        [
          "1. Multifuncional láser B/N 45 ppm A3",
          "   Ref: MF-4501-CN · Condición: Reacondicionada",
          "   Cantidad: 1 · Precio: $ 10.400.000",
          "   Acepta financiamiento: Sí",
        ].join("\n"),
        [
          "2. Tóner negro alto rendimiento",
          "   Ref: TN-401 · Condición: Nuevo",
          "   Cantidad: 2 · Precio: $ 245.700 c/u (oferta hasta el 31 de octubre, antes $ 289.000) · Subtotal: $ 491.400",
          "   Acepta financiamiento: No",
        ].join("\n"),
        "Total estimado: $ 10.891.400",
      ].join("\n\n"),
    );
  });

  it("indica la oferta también cuando se pide una sola unidad", () => {
    expect(composeOrderMessage(order([aLine(tonerOnOffer, 1)]), "Tienda")).toContain(
      "Precio: $ 245.700 (oferta hasta el 31 de octubre, antes $ 289.000)",
    );
  });
});
