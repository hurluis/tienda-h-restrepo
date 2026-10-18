import { err, ok, type Result } from "./result";

declare const copBrand: unique symbol;

/** Valor en pesos colombianos. Entero y nunca negativo: el negocio no maneja centavos. */
export type Cop = number & { readonly [copBrand]: "Cop" };

export type MoneyError = { readonly code: "money.invalid"; readonly value: number };

export function parseCop(value: number): Result<Cop, MoneyError> {
  return Number.isSafeInteger(value) && value >= 0
    ? ok(value as Cop)
    : err({ code: "money.invalid", value });
}

/** Para valores que ya se validaron (constantes, datos de prueba). Lanza si el valor es inválido. */
export function cop(value: number): Cop {
  const parsed = parseCop(value);
  if (!parsed.ok) throw new RangeError(`Valor en pesos inválido: ${value}`);
  return parsed.value;
}

export const multiplyCop = (amount: Cop, factor: number): Cop => cop(amount * factor);

export const sumCop = (amounts: readonly Cop[]): Cop =>
  cop(amounts.reduce((total, amount) => total + amount, 0));

/** Redondea al múltiplo de `step` más cercano (por ejemplo, centenas). */
export const roundCop = (amount: number, step: number): Cop =>
  cop(Math.round(amount / step) * step);
