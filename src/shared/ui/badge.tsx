import type { ReactNode } from "react";

import styles from "./badge.module.css";

export type BadgeTone =
  "new" | "likeNew" | "used" | "neutral" | "discount" | "soldOut" | "featured";

/** Insignia pequeña. El color nunca es la única señal: siempre lleva texto. */
export function Badge({
  tone,
  icon,
  children,
}: {
  tone: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      {icon}
      {children}
    </span>
  );
}
