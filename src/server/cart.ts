import "server-only";

import { cookies } from "next/headers";
import { connection } from "next/server";
import { z } from "zod";

import { MAX_UNITS_PER_LINE, type PurchasableProductDto } from "@/modules/catalog";
import { type Cart, type CartView, cartUnits, MAX_CART_LINES } from "@/modules/ordering";
import { serverEnv } from "@/shared/infrastructure/env";

import { container } from "./container";
import { orderLineSchema } from "./order-line-schema";

/*
 * El carrito vive en una cookie del navegador (ADR-0017): sin cuentas de cliente, sin base de datos
 * y con la página del carrito renderizada en el servidor. La cookie es editable, así que se valida
 * al leerla y cada operación vuelve a consultar el catálogo.
 */
export const CART_COOKIE = "carrito";
const CART_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

const cartSchema = z.array(orderLineSchema).max(MAX_CART_LINES);

/** Una cookie editada puede repetir un producto: se une en una línea, sin pasar del tope por línea. */
function mergeLines(lines: Cart): Cart {
  const quantities = new Map<string, number>();
  for (const { productId, quantity } of lines) {
    quantities.set(
      productId,
      Math.min(MAX_UNITS_PER_LINE, (quantities.get(productId) ?? 0) + quantity),
    );
  }
  return [...quantities].map(([productId, quantity]) => ({ productId, quantity }));
}

export function parseCart(raw: string | undefined): Cart {
  if (raw === undefined || raw === "") return [];
  try {
    const parsed = cartSchema.safeParse(JSON.parse(raw));
    return parsed.success ? mergeLines(parsed.data) : [];
  } catch {
    return [];
  }
}

export async function readCart(): Promise<Cart> {
  return parseCart((await cookies()).get(CART_COOKIE)?.value);
}

/** Solo desde Server Actions: Next.js vuelve a renderizar la página con el carrito nuevo. */
export async function writeCart(cart: Cart): Promise<void> {
  const store = await cookies();
  if (cart.length === 0) {
    store.delete(CART_COOKIE);
    return;
  }
  store.set(CART_COOKIE, JSON.stringify(cart), {
    httpOnly: true,
    sameSite: "lax",
    secure: serverEnv().NEXT_PUBLIC_SITE_URL.startsWith("https://"),
    path: "/",
    maxAge: CART_MAX_AGE_SECONDS,
  });
}

export async function readCartUnits(): Promise<number> {
  return cartUnits(await readCart());
}

/*
 * Sin caché a propósito: la clave sería el contenido de cada cookie y el carrito podría mostrar un precio
 * distinto del que se cobra. `connection()` va antes porque la cookie existe en el prerender en tiempo de
 * ejecución, pero la hora (precio vigente) solo se puede leer con una petición real.
 */

/** Líneas, lo que entra al pedido y total, con precio vigente. La usan la página y "Enviar pedido". */
export async function getCartView(): Promise<CartView> {
  await connection();
  return container().ordering.viewCart(await readCart());
}

/**
 * Foto, nombre, condición y categoría de los productos del carrito, para pintar sus líneas. Lee la cookie
 * por su cuenta para que la página la pida junto con `getCartView` y no espere una consulta tras otra.
 */
export async function getCartProducts(): Promise<readonly PurchasableProductDto[]> {
  await connection();
  const cart = await readCart();
  return container().catalog.getProductsByIds(cart.map((line) => line.productId));
}
