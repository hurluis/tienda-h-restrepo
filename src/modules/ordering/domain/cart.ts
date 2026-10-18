import { type Cop, err, multiplyCop, ok, type Result, sumCop } from "@/shared/kernel";

import type { OrderableProduct } from "./order-line";

/** Línea del carrito: solo qué producto y cuántos. El precio se calcula al mostrarlo o pedirlo. */
export interface CartLine {
  readonly productId: string;
  readonly quantity: number;
}

export type Cart = readonly CartLine[];

/** Productos distintos en un carrito: los mismos que admite un pedido. */
export const MAX_CART_LINES = 30;

export type CartError =
  | { readonly code: "cart.full"; readonly max: number }
  | { readonly code: "cart.unique_piece_already_added" }
  | { readonly code: "cart.product_unavailable" };

type CartProduct = Pick<OrderableProduct, "productId" | "isAvailable" | "maxQuantity">;

const clampQuantity = (quantity: number, max: number): number =>
  Math.min(Math.max(Math.trunc(quantity) || 1, 1), Math.max(max, 1));

/**
 * Agrega un producto (requisito C7). Una pieza única (máximo 1) no se agrega dos veces;
 * de los demás se suman unidades hasta el máximo del producto.
 */
export function addToCart(
  cart: Cart,
  product: CartProduct,
  quantity: number,
): Result<Cart, CartError> {
  if (!product.isAvailable) return err({ code: "cart.product_unavailable" });
  const current = cart.find((line) => line.productId === product.productId);
  if (current !== undefined) {
    if (product.maxQuantity <= 1) return err({ code: "cart.unique_piece_already_added" });
    return ok(
      cart.map((line) =>
        line === current
          ? { ...line, quantity: clampQuantity(line.quantity + quantity, product.maxQuantity) }
          : line,
      ),
    );
  }
  if (cart.length >= MAX_CART_LINES) return err({ code: "cart.full", max: MAX_CART_LINES });
  return ok([
    ...cart,
    { productId: product.productId, quantity: clampQuantity(quantity, product.maxQuantity) },
  ]);
}

/** Cambia las unidades de una línea, siempre entre 1 y el máximo del producto. */
export const changeCartQuantity = (cart: Cart, product: CartProduct, quantity: number): Cart =>
  cart.map((line) =>
    line.productId === product.productId
      ? { ...line, quantity: clampQuantity(quantity, product.maxQuantity) }
      : line,
  );

export const removeFromCart = (cart: Cart, productId: string): Cart =>
  cart.filter((line) => line.productId !== productId);

/** Cada línea con su producto vigente; las que el catálogo ya no muestra se descartan. */
function resolveLines<P extends CartProduct>(cart: Cart, products: readonly P[]) {
  const byId = new Map(products.map((product) => [product.productId, product]));
  return cart.flatMap((line) => {
    const product = byId.get(line.productId);
    return product === undefined
      ? []
      : [{ product, quantity: clampQuantity(line.quantity, product.maxQuantity) }];
  });
}

/**
 * Carrito depurado para guardarlo: sin productos que el catálogo ya no muestra y con cada cantidad
 * dentro del máximo. La cookie es editable: una línea fantasma ocuparía cupo y sumaría unidades.
 */
export const keepOrderable = (cart: Cart, products: readonly CartProduct[]): Cart =>
  resolveLines(cart, products).map(({ product, quantity }) => ({
    productId: product.productId,
    quantity,
  }));

export interface CartViewLine {
  readonly productId: string;
  readonly quantity: number;
  readonly isAvailable: boolean;
  readonly unitPrice: Cop;
  readonly subtotal: Cop;
}

export interface CartView {
  /** Líneas vigentes en el orden del carrito, también las agotadas (se avisa que no se incluyen). */
  readonly lines: readonly CartViewLine[];
  /** Lo que entra al pedido: solo lo disponible. */
  readonly orderItems: Cart;
  /** Total estimado de lo disponible. */
  readonly total: Cop;
}

/** Carrito con precio vigente. Los agotados se muestran, pero no entran al pedido ni al total. */
export function priceCart(cart: Cart, products: readonly OrderableProduct[]): CartView {
  const lines = resolveLines(cart, products).map(({ product, quantity }): CartViewLine => ({
    productId: product.productId,
    quantity,
    isAvailable: product.isAvailable,
    unitPrice: product.unitPrice,
    subtotal: multiplyCop(product.unitPrice, quantity),
  }));
  const available = lines.filter((line) => line.isAvailable);
  return {
    lines,
    orderItems: available.map(({ productId, quantity }) => ({ productId, quantity })),
    total: sumCop(available.map((line) => line.subtotal)),
  };
}

/** Unidades en el carrito (contador del encabezado). */
export const cartUnits = (cart: Cart): number =>
  cart.reduce((total, line) => total + line.quantity, 0);
