import { describe, expect, it } from "vitest";

import { unwrap } from "@/shared/kernel";

import { placeOrder } from "../domain";
import { aLine, ordersFake } from "../testing/builders";
import { describeOrderRepositoryContract } from "../testing/order-repository.contract";

import { createInMemoryOrderRepository } from "./in-memory-order-repository";

describeOrderRepositoryContract("memoria", () => createInMemoryOrderRepository());
describeOrderRepositoryContract("doble de prueba", () => ordersFake());

describe("createInMemoryOrderRepository", () => {
  it("empieza en el consecutivo indicado", async () => {
    const repository = createInMemoryOrderRepository({ firstSequence: 143 });
    expect(await repository.nextNumber()).toBe("P-000143");
  });

  it("conserva solo los últimos pedidos para no agotar la memoria", async () => {
    const repository = createInMemoryOrderRepository({ limit: 2 });
    const save = async () => {
      const number = await repository.nextNumber();
      await repository.save(
        unwrap(
          placeOrder({ number, channel: "whatsapp", lines: [aLine()], placedAt: new Date(0) }),
        ),
      );
      return number;
    };
    const first = await save();
    await save();
    const third = await save();
    expect(await repository.findByNumber(first)).toBeNull();
    expect(await repository.findByNumber(third)).not.toBeNull();
  });
});
