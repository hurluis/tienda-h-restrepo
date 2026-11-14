import { CONDITION_DESCRIPTIONS, CONDITION_LABELS, PRODUCT_CONDITIONS } from "../domain";

export { CONDITION_DESCRIPTIONS, CONDITION_LABELS };

/** Las publicaciones de la tienda usan las mismas definiciones que la ficha y el selector. */
export const conditionDefinitions = () =>
  PRODUCT_CONDITIONS.map((condition) => ({
    condition,
    label: CONDITION_LABELS[condition],
    description: CONDITION_DESCRIPTIONS[condition],
  }));
