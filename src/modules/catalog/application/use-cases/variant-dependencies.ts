import type { Clock } from "@/shared/kernel";
import type {
  CategoryRepository,
  ProductRepository,
  VariantGroupEditor,
  VariantGroupRepository,
} from "../ports";

export interface VariantDependencies {
  readonly products: ProductRepository;
  readonly categories: CategoryRepository;
  readonly variantGroups: VariantGroupRepository;
  readonly variantEditor: VariantGroupEditor;
  readonly clock: Clock;
  readonly newProductId: () => string;
}
