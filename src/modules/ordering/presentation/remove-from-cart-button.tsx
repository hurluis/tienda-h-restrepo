"use client";

import { useTransition } from "react";

import { TrashIcon } from "@/shared/ui/icons";
import { showToast } from "@/shared/ui/toast";

/**
 * Botón "Quitar" de cada línea del carrito. Con JavaScript avisa "Producto quitado del carrito" al
 * terminar, como el prototipo (la línea ya desapareció, por eso el aviso no depende de su estado);
 * sin JavaScript es un formulario normal.
 */
export function RemoveFromCartButton({
  action,
  productId,
  productName,
  className,
}: {
  action: (formData: FormData) => Promise<void>;
  productId: string;
  productName: string;
  className?: string;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <form
      action={action}
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(async () => {
          await action(formData);
          showToast("Producto quitado del carrito");
        });
      }}
    >
      <input type="hidden" name="productId" value={productId} />
      <button
        type="submit"
        className={className}
        disabled={pending}
        aria-label={`Quitar ${productName} del carrito`}
      >
        <TrashIcon />
      </button>
    </form>
  );
}
