import { err, ok, type Result } from "@/shared/kernel";

declare const orderNumberBrand: unique symbol;

/** Número de pedido que ve el cliente y el dueño: `P-000143`. */
export type OrderNumber = string & { readonly [orderNumberBrand]: "OrderNumber" };

const ORDER_NUMBER = /^P-\d{6,}$/;

export type OrderNumberError = { readonly code: "order_number.invalid"; readonly value: string };

export function parseOrderNumber(value: string): Result<OrderNumber, OrderNumberError> {
  return ORDER_NUMBER.test(value)
    ? ok(value as OrderNumber)
    : err({ code: "order_number.invalid", value });
}

/** Convierte un consecutivo en número de pedido: `143` → `P-000143`. */
export function orderNumberFromSequence(sequence: number): OrderNumber {
  if (!Number.isSafeInteger(sequence) || sequence < 1) {
    throw new RangeError(`Consecutivo de pedido inválido: ${sequence}`);
  }
  return `P-${String(sequence).padStart(6, "0")}` as OrderNumber;
}
