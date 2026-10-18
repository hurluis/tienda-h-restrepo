import { readCartUnits } from "@/server/cart";

/**
 * Contador del carrito. Lee la cookie, así que va dentro de `<Suspense>`. Como en el prototipo, en
 * escritorio muestra "0" y en celular (`hideWhenEmpty`) solo aparece si hay algo en el carrito.
 */
export async function CartUnits({
  className,
  hideWhenEmpty = false,
}: {
  className?: string;
  hideWhenEmpty?: boolean;
}) {
  const units = await readCartUnits();
  return (
    <span className={className} hidden={hideWhenEmpty && units === 0}>
      {units}
      <span className="sr-only"> {units === 1 ? "unidad" : "unidades"}</span>
    </span>
  );
}
