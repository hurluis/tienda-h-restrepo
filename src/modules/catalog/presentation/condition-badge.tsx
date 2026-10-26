import type { ReactNode } from "react";

import { Badge, type BadgeTone } from "@/shared/ui/badge";
import { CheckIcon, CycleIcon, ToolIcon } from "@/shared/ui/icons";

import { CONDITION_LABELS, type ProductCondition } from "../domain";

const TONES: Record<ProductCondition, BadgeTone> = {
  new: "new",
  like_new: "likeNew",
  used: "used",
};

/** Nuevo: visto bueno. Reacondicionada: restaurada en taller. Importada de segunda: vuelve a circular. */
export const CONDITION_ICONS: Record<ProductCondition, ReactNode> = {
  new: <CheckIcon />,
  like_new: <ToolIcon />,
  used: <CycleIcon />,
};

/** Etiqueta de condición visible en catálogo y ficha (requisito C12). */
export function ConditionBadge({ condition }: { condition: ProductCondition }) {
  return (
    <Badge tone={TONES[condition]} icon={CONDITION_ICONS[condition]}>
      {CONDITION_LABELS[condition]}
    </Badge>
  );
}
