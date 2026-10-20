import postgres, { type Sql } from "postgres";

import { calendarDate, cop, unwrap } from "@/shared/kernel";

import type { OrderRepository } from "../application/ports";
import {
  type Order,
  type OrderLine,
  type OrderStatus,
  orderNumberFromSequence,
  parseOrderNumber,
  type SalesChannel,
} from "../domain";

interface OrderRow {
  readonly number: string;
  readonly channel: SalesChannel;
  readonly status: OrderStatus;
  readonly total_cop: string;
  readonly placed_at: Date;
  readonly lines: readonly LineRow[];
}

interface LineRow {
  readonly product_id: string;
  readonly reference: string;
  readonly name: string;
  readonly condition_label: string;
  readonly quantity: number;
  readonly unit_price_cop: number;
  readonly regular_unit_price_cop: number;
  readonly offer_ends_on: string | null;
  readonly financing_accepted: boolean;
  readonly url: string;
}

const toLine = (row: LineRow): OrderLine => ({
  productId: row.product_id,
  reference: row.reference,
  name: row.name,
  conditionLabel: row.condition_label,
  quantity: row.quantity,
  unitPrice: cop(row.unit_price_cop),
  regularUnitPrice: cop(row.regular_unit_price_cop),
  offerEndsOn: row.offer_ends_on === null ? null : calendarDate(row.offer_ends_on),
  financingAccepted: row.financing_accepted,
  url: row.url,
});

/** El número ya existe. Las dos inserciones corren a la vez, así que puede saltar cualquiera de las dos llaves. */
const isDuplicateOrder = (error: unknown): boolean =>
  error instanceof postgres.PostgresError &&
  error.code === "23505" &&
  ["orders_pkey", "order_lines_pkey"].includes(error.constraint_name ?? "");

/**
 * Pedidos en PostgreSQL (ADR-0018). El número sale de la secuencia `tienda.order_number_seq`. El pedido
 * y sus líneas se insertan en una sola sentencia, que es atómica: nunca queda un pedido sin líneas.
 * No se usa `sql.begin`: el cliente no encadena consultas por el pooler (ver `createDatabase`).
 *
 * Guardar un número que ya existe solo cambia el estado (las líneas son una copia fija, sección 4.2).
 * La tienda pública nunca lo hace: su rol (`tienda_app`) solo inserta; `findByNumber` y el cambio de
 * estado son para el panel (fase 3), que tendrá su propio permiso.
 */
export function createPostgresOrderRepository(sql: Sql): OrderRepository {
  return {
    nextNumber: async () => {
      const [row] = await sql<{ value: string }[]>`
        select nextval('tienda.order_number_seq') as value`;
      return orderNumberFromSequence(Number(row?.value));
    },
    save: async (order) => {
      const lines = order.lines.map((line, position) => ({
        order_number: order.number,
        position,
        product_id: line.productId,
        reference: line.reference,
        name: line.name,
        condition_label: line.conditionLabel,
        quantity: line.quantity,
        unit_price_cop: line.unitPrice,
        regular_unit_price_cop: line.regularUnitPrice,
        offer_ends_on: line.offerEndsOn,
        financing_accepted: line.financingAccepted,
        url: line.url,
      }));
      try {
        // Sin `returning` ni `on conflict do update`: el rol de la tienda solo puede insertar.
        await sql`
          with placed as (
            insert into tienda.orders ${sql({
              number: order.number,
              channel: order.channel,
              status: order.status,
              total_cop: order.total,
              placed_at: order.placedAt,
            })}
          )
          insert into tienda.order_lines ${sql(lines)}`;
      } catch (error) {
        if (!isDuplicateOrder(error)) throw error;
        await sql`update tienda.orders set status = ${order.status} where number = ${order.number}`;
      }
    },
    findByNumber: async (number) => {
      const [row] = await sql<OrderRow[]>`
        select o.number, o.channel, o.status, o.total_cop, o.placed_at,
          (select coalesce(json_agg(
              json_build_object(
                'product_id', l.product_id, 'reference', l.reference, 'name', l.name,
                'condition_label', l.condition_label, 'quantity', l.quantity,
                'unit_price_cop', l.unit_price_cop, 'regular_unit_price_cop', l.regular_unit_price_cop,
                'offer_ends_on', l.offer_ends_on, 'financing_accepted', l.financing_accepted,
                'url', l.url)
              order by l.position), '[]')
            from tienda.order_lines l where l.order_number = o.number) as lines
        from tienda.orders o
        where o.number = ${number}`;
      if (row === undefined) return null;
      const order: Order = {
        number: unwrap(parseOrderNumber(row.number)),
        channel: row.channel,
        status: row.status,
        lines: row.lines.map(toLine),
        total: cop(Number(row.total_cop)),
        placedAt: row.placed_at.toISOString(),
      };
      return order;
    },
  };
}
