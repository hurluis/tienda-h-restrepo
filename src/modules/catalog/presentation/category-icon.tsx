import type { ReactNode } from "react";

import {
  BinderIcon,
  BoxIcon,
  GuillotineIcon,
  IdCardIcon,
  LaminatorIcon,
  OfficeEquipmentIcon,
  PaperIcon,
  PrinterIcon,
  TonerIcon,
} from "@/shared/ui/icons";

/** Ícono lineal de cada categoría de la tienda (el id de una categoría es su slug). */
const ICONS: Readonly<Record<string, ReactNode>> = {
  "impresoras-y-produccion": <PrinterIcon />,
  guillotinas: <GuillotineIcon />,
  "toneres-y-suministros": <TonerIcon />,
  laminadoras: <LaminatorIcon />,
  "argolladoras-y-perforadoras": <BinderIcon />,
  "equipos-de-oficina": <OfficeEquipmentIcon />,
  identificacion: <IdCardIcon />,
  papeleria: <PaperIcon />,
};

/**
 * Lo que se dibuja en el círculo de una categoría sin foto: nunca una foto prestada de otra categoría.
 * Una categoría nueva que todavía no tiene ícono propio usa la caja genérica.
 */
export function CategoryIcon({ slug }: { slug: string }) {
  return ICONS[slug] ?? <BoxIcon />;
}
