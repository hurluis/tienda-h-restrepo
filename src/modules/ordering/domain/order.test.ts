import { describe, expect, it } from "vitest";

import { aLine, anOrderableProduct, tonerOnOffer } from "../testing/builders";

import { changeOrderStatus, type Order, placeOrder } from "./order";
import { createOrderLine, isOnOffer, lineSubtotal } from "./order-line";
import { orderNumberFromSequence, parseOrderNumber } from "./order-number";
import { canTransition } from "./order-status";

const number = orderNumberFromSequence(143);
const placedAt = new Date("2026-10-16T15:00:00Z");

describe("número de pedido", () => {
  it("se forma con el consecutivo", () => {
    expect(number).toBe("P-000143");
    expect(orderNumberFromSequence(1_234_567)).toBe("P-1234567");
  });

  it.each([0, -1, 1.5])("rechaza el consecutivo %s", (value) => {
    expect(() => orderNumberFromSequence(value)).toThrow(RangeError);
  });

  it("valida el formato", () => {
    expect(parseOrderNumber("P-000143").ok).toBe(true);
    expect(parseOrderNumber("143").ok).toBe(false);
  });
});

describe("línea de pedido", () => {
  it("copia el precio vigente del producto", () => {
    const line = aLine(tonerOnOffer, 2);
    expect(line).toMatchObject({ unitPrice: 245_700, regularUnitPrice: 289_000, quantity: 2 });
    expect(lineSubtotal(line)).toBe(491_400);
    expect(isOnOffer(line)).toBe(true);
    expect(isOnOffer(aLine())).toBe(false);
  });

  it("no permite pedir productos agotados", () => {
    expect(createOrderLine(anOrderableProduct({ isAvailable: false }), 1)).toEqual({
      ok: false,
      error: { code: "order_line.product_unavailable", productId: "mf-4501-cn" },
    });
  });

  it.each([0, 2, 1.5])("una pieza única no admite cantidad %s (requisito C15)", (quantity) => {
    expect(createOrderLine(anOrderableProduct(), quantity)).toEqual({
      ok: false,
      error: { code: "order_line.invalid_quantity", productId: "mf-4501-cn", max: 1 },
    });
  });
});

describe("placeOrder", () => {
  it("registra el pedido pendiente con el total", () => {
    const result = placeOrder({
      number,
      channel: "whatsapp",
      lines: [aLine(), aLine(tonerOnOffer, 2)],
      placedAt,
    });
    expect(result).toMatchObject({
      ok: true,
      value: {
        number,
        channel: "whatsapp",
        status: "pending",
        total: 10_891_400,
        placedAt: "2026-10-16T15:00:00.000Z",
      },
    });
  });

  it("no registra pedidos vacíos ni con productos repetidos", () => {
    expect(placeOrder({ number, channel: "whatsapp", lines: [], placedAt })).toEqual({
      ok: false,
      error: { code: "order.empty" },
    });
    expect(
      placeOrder({ number, channel: "whatsapp", lines: [aLine(), aLine()], placedAt }),
    ).toEqual({
      ok: false,
      error: { code: "order.duplicate_product", productId: "mf-4501-cn" },
    });
  });
});

describe("estado del pedido", () => {
  const order = (): Order => {
    const result = placeOrder({ number, channel: "whatsapp", lines: [aLine()], placedAt });
    if (!result.ok) throw new Error("fixture");
    return result.value;
  };

  it("el dueño lo marca como atendido o cancelado", () => {
    const attended = changeOrderStatus(order(), "attended");
    expect(attended.ok && attended.value.status).toBe("attended");
    expect(canTransition("pending", "cancelled")).toBe(true);
  });

  it("permite deshacer un cambio volviendo a pendiente", () => {
    expect(canTransition("cancelled", "pending")).toBe(true);
    expect(canTransition("attended", "pending")).toBe(true);
  });

  it("no permite pasar de cancelado a atendido sin reabrir", () => {
    const cancelled = { ...order(), status: "cancelled" as const };
    expect(changeOrderStatus(cancelled, "attended")).toEqual({
      ok: false,
      error: { code: "order.invalid_transition", from: "cancelled", to: "attended" },
    });
  });

  it("cambiar al mismo estado no hace nada", () => {
    const current = order();
    expect(changeOrderStatus(current, "pending")).toEqual({ ok: true, value: current });
  });
});
