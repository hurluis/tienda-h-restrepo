import type { Clock } from "@/shared/kernel";

import type { CategoryRepository, ProductRepository } from "../ports";

/** Puertos que necesitan los casos de uso del catálogo. Se conectan en `src/server/container.ts`. */
export interface CatalogDependencies {
  readonly products: ProductRepository;
  readonly categories: CategoryRepository;
  readonly clock: Clock;
}
