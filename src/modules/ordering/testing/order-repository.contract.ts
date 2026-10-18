import { describe, expect, it } from "vitest";

import { unwrap } from "@/shared/kernel";

import type { OrderRepository } from "../application/ports";
import { placeOrder } from "../domain";

import { aLine, tonerOnOffer } from "./builders";

/**
 * Contrato que debe cumplir cualquier implementación de `OrderRepository` (memoria, base de datos).
 * Protege la sección 4.2: el pedido guardado conserva líneas y precios copiados aunque el catálogo cambie.
 */
export function describeOrderRepositoryContract(
  name: string,
  createRepository: () => OrderRepository | Promise<OrderRepository>,
) {
  describe(`Contrato OrderRepository: ${name}`, () => {
    it("entrega números únicos y crecientes aunque se pidan a la vez", async () => {
      const repository = await createRepository();
      const numbers = await Promise.all(Array.from({ length: 20 }, () => repository.nextNumber()));
      expect(new Set(numbers).size).toBe(20);
      expect(
        numbers.every((number, index) => index === 0 || number > (numbers[index - 1] ?? "")),
      ).toBe(true);
    });

    it("lo guardado se lee igual: líneas, precios unitarios, oferta y hora", async () => {
      const repository = await createRepository();
      const order = unwrap(
        placeOrder({
          number: await repository.nextNumber(),
          channel: "whatsapp",
          lines: [aLine(), aLine(tonerOnOffer, 2)],
          placedAt: new Date("2026-10-16T15:00:00Z"),
        }),
      );
      await repository.save(order);
      expect(await repository.findByNumber(order.number)).toEqual(order);
    });

    it("guardar de nuevo el mismo número actualiza el pedido (cambio de estado)", async () => {
      const repository = await createRepository();
      const order = unwrap(
        placeOrder({
          number: await repository.nextNumber(),
          channel: "whatsapp",
          lines: [aLine()],
          placedAt: new Date("2026-10-16T15:00:00Z"),
        }),
      );
      await repository.save(order);
      await repository.save({ ...order, status: "attended" });
      expect((await repository.findByNumber(order.number))?.status).toBe("attended");
    });

    it("un número que no existe devuelve null", async () => {
      const repository = await createRepository();
      expect(await repository.findByNumber(await repository.nextNumber())).toBeNull();
    });
  });
}
