import Link, { type LinkProps } from "next/link";
import type { ComponentProps } from "react";

import styles from "./button.module.css";

type Variant = "primary" | "outline";
type Size = "sm" | "md" | "lg";

interface StyleProps {
  readonly variant?: Variant;
  readonly size?: Size;
  readonly block?: boolean;
}

/** Clases de botón para un `<a>` externo (WhatsApp, mapas), donde no aplica `Link`. */
export function buttonClass(
  { variant = "primary", size = "md", block = false }: StyleProps = {},
  extra?: string,
) {
  return [
    styles.button,
    styles[variant],
    size === "md" ? "" : styles[size],
    block ? styles.block : "",
    extra ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** Botón de acción. El lima es la acción principal de cada pantalla (DESIGN.md: One Voice). */
export function Button({
  variant,
  size,
  block,
  className,
  ...props
}: StyleProps & ComponentProps<"button">) {
  return (
    <button type="button" className={buttonClass({ variant, size, block }, className)} {...props} />
  );
}

/** Enlace interno con apariencia de botón. Genérico como `Link` para conservar las rutas tipadas. */
export function ButtonLink<RouteType>({
  variant,
  size,
  block,
  className,
  ...props
}: StyleProps & LinkProps<RouteType>) {
  return (
    <Link<RouteType> className={buttonClass({ variant, size, block }, className)} {...props} />
  );
}
