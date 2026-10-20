import { afterAll, describe } from "vitest";

import { closeTestDatabase, hasTestDatabase, testDatabase } from "@/shared/testing/test-database";

import { describeOrderRepositoryContract } from "../testing/order-repository.contract";

import { createPostgresOrderRepository } from "./postgres-order-repository";

describe.skipIf(!hasTestDatabase)("pedidos en PostgreSQL (tienda_pruebas)", () => {
  const sql = testDatabase();
  afterAll(closeTestDatabase);

  describeOrderRepositoryContract("postgres", async () => {
    await sql`truncate tienda.order_lines, tienda.orders`;
    await sql`alter sequence tienda.order_number_seq restart`;
    return createPostgresOrderRepository(sql);
  });
});
