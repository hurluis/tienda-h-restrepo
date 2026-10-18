/** Respuesta de "Agregar al carrito". Cada respuesta es un objeto nuevo: así se repite el aviso. */
export interface CartActionState {
  readonly status: "idle" | "added" | "error";
  readonly message: string;
}

export const IDLE_CART_STATE: CartActionState = { status: "idle", message: "" };

export type CartAction = (state: CartActionState, formData: FormData) => Promise<CartActionState>;
