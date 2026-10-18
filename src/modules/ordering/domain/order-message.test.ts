import { describe, expect, it } from "vitest";

import { unwrap } from "@/shared/kernel";

import { aLine, tonerOnOffer } from "../testing/builders";

import { placeOrder } from "./order";
import { composeOrderMessage } from "./order-message";
import { orderNumberFromSequence } from "./order-number";

const order = (lines = [aLine(), aLine(tonerOnOffer, 2)]) =>
  unwrap(
    placeOrder({
      number: orderNumberFromSequence(143),
      channel: "whatsapp",
      lines,
      placedAt: new Date("2026-10-16T15:00:00Z"),
    }),
  );

describe("composeOrderMessage (sección 2.3)", () => {
  it("incluye por producto nombre, referencia, condición, cantidad, precio, financiamiento y enlace", () => {
    expect(composeOrderMessage(order(), "Jorge H. Restrepo")).toBe(
      [
        "Hola, vengo de la página web de Jorge H. Restrepo y quiero hacer el pedido P-000143:",
        [
          "1. Multifuncional láser B/N 45 ppm A3",
          "   Ref: MF-4501-CN · Condición: Como nuevo",
          "   Cantidad: 1 · Precio: $ 10.400.000",
          "   Acepta financiamiento: Sí",
          "   https://tienda.test/producto/mf-4501-cn",
        ].join("\n"),
        [
          "2. Tóner negro alto rendimiento",
          "   Ref: TN-401 · Condición: Nuevo",
          "   Cantidad: 2 · Precio: $ 245.700 c/u (oferta hasta el 31 de octubre, antes $ 289.000) · Subtotal: $ 491.400",
          "   Acepta financiamiento: No",
          "   https://tienda.test/producto/toner-tn-401",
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
