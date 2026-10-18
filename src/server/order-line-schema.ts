import { z } from "zod";

import { MAX_UNITS_PER_LINE } from "@/modules/catalog";

/**
 * Producto y cantidad tal como llegan del navegador (formularios y cookie del carrito). Es la única
 * definición: el catálogo decide después si el producto existe y cuántas unidades admite.
 */
export const orderLineSchema = z.object({
  productId: z.string().trim().min(1).max(64),
  quantity: z.coerce.number().int().min(1).max(MAX_UNITS_PER_LINE),
});

/** Lee producto y cantidad de un formulario; sin cantidad, una unidad. */
export const readOrderLine = (formData: FormData) =>
  orderLineSchema.safeParse({
    productId: formData.get("productId"),
    quantity: formData.get("quantity") ?? 1,
  });
