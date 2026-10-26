import { businessDateOf, ok, type Result } from "@/shared/kernel";

import {
  newProduct,
  nextProductReference,
  parseProductId,
  type ProductReference,
  slugify,
  uniqueSlug,
} from "../../domain";
import type { AdminProductError, NewAdminProductInput } from "../admin-input";

import { checkReference, findCategory } from "./admin-shared";
import type { CatalogAdminDependencies } from "./dependencies";

/**
 * Crea un producto desde el panel (A2). Solo pide nombre, precio, categoría y una foto; la condición
 * es "Nuevo" por defecto. Sin referencia, se genera con el prefijo de la categoría (ADR-0014 punto 5).
 * El slug sale del nombre y la referencia y, si ya existe, lleva un sufijo.
 */
export function makeCreateAdminProduct({
  products,
  categories,
  clock,
  editor,
  newProductId,
}: Omit<CatalogAdminDependencies, "videoFileUrlPrefixes">) {
  return async function createAdminProduct(
    input: NewAdminProductInput,
  ): Promise<Result<{ readonly id: string }, AdminProductError>> {
    const [allProducts, allCategories] = await Promise.all([
      products.findAll(),
      categories.findAll(),
    ]);
    const category = findCategory(allCategories, input.categoryId);
    if (!category.ok) return category;

    const written = input.reference?.trim() ?? "";
    let reference: ProductReference;
    if (written === "") {
      reference = nextProductReference(
        category.value.slug,
        allProducts.map((product) => product.reference),
      );
    } else {
      const checked = checkReference(written, allProducts);
      if (!checked.ok) return checked;
      reference = checked.value;
    }

    const id = parseProductId(newProductId());
    if (!id.ok) throw new Error("El generador de identificadores devolvió un id vacío");
    const condition = input.condition ?? "new";
    const product = newProduct({
      id: id.value,
      // Nombre más referencia: siempre hay letras o cifras, así que el slug nunca queda vacío.
      slug: uniqueSlug(
        slugify(`${input.name} ${reference}`),
        new Set(allProducts.map((item) => item.slug)),
      ),
      reference,
      name: input.name,
      categoryId: category.value.id,
      price: input.price,
      condition,
      conditionNotes: input.conditionNotes ?? "",
      description: input.description ?? "",
      highlights: input.highlights ?? [],
      specifications: input.specifications ?? [],
      images: input.images,
      modelKey: input.modelKey ?? null,
      createdOn: businessDateOf(clock.now()),
    });
    if (!product.ok) return product;

    const saved = await editor.save([product.value]);
    if (!saved.ok) return saved;
    return ok({ id: product.value.id });
  };
}
