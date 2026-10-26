import { businessDateOf, type CalendarDate, err, ok, type Result } from "@/shared/kernel";

import {
  applyPromotion,
  type Category,
  changeCondition,
  changeFinancing,
  changePrice,
  changeStatus,
  changeVideos,
  editProductDetails,
  featureProduct,
  parseProductId,
  parseVideoUrl,
  type Product,
  type ProductVideo,
  removePromotion,
  unfeatureProduct,
} from "../../domain";
import type { AdminProductDto } from "../admin-dto";
import type {
  AdminProductChange,
  AdminProductDetailsInput,
  AdminProductError,
  VideoInput,
} from "../admin-input";
import { toAdminProductDto } from "../admin-mappers";
import { indexCategories } from "../mappers";
import type { ProductRepository } from "../ports";

import { checkReference, findCategory, parseOptionalDate, parsePeriod } from "./admin-shared";
import type { CatalogAdminDependencies } from "./dependencies";

interface ChangeContext {
  readonly today: CalendarDate;
  readonly categories: readonly Category[];
  readonly products: ProductRepository;
  readonly videoFileUrlPrefixes: readonly string[];
}

/** Si un enlace falla se devuelve cuál (desde 0) y no se guarda ninguno. */
function editVideos(
  product: Product,
  inputs: readonly VideoInput[],
  prefixes: readonly string[],
): Result<Product, AdminProductError> {
  const videos: ProductVideo[] = [];
  for (const [index, input] of inputs.entries()) {
    const parsed = parseVideoUrl(input.url, prefixes);
    if (!parsed.ok) {
      const reason = parsed.error.code === "video.invalid_url" ? "invalid_url" : "host_not_allowed";
      return err({ code: "admin_product.invalid_video", index, reason });
    }
    videos.push({ ...parsed.value, title: input.title });
  }
  return changeVideos(product, videos);
}

async function editDetails(
  product: Product,
  input: AdminProductDetailsInput,
  context: ChangeContext,
): Promise<Result<Product, AdminProductError>> {
  const category = findCategory(context.categories, input.categoryId);
  if (!category.ok) return category;
  const reference = checkReference(input.reference, await context.products.findAll(), product.id);
  if (!reference.ok) return reference;
  return editProductDetails(product, {
    ...input,
    categoryId: category.value.id,
    reference: reference.value,
  });
}

function applyChange(
  product: Product,
  change: AdminProductChange,
  context: ChangeContext,
): Result<Product, AdminProductError> | Promise<Result<Product, AdminProductError>> {
  switch (change.kind) {
    case "price": {
      const base = change.removePromotion === true ? removePromotion(product) : ok(product);
      return base.ok ? changePrice(base.value, change.price, context.today) : base;
    }
    case "status":
      return changeStatus(product, change.status);
    case "condition":
      return changeCondition(product, change.condition, change.conditionNotes);
    case "feature": {
      const until = parseOptionalDate(change.until, "until");
      return until.ok ? featureProduct(product, context.today, until.value) : until;
    }
    case "unfeature":
      return unfeatureProduct(product);
    case "promotion": {
      const period = parsePeriod(change.period);
      return period.ok
        ? applyPromotion(product, change.discount, period.value, context.today)
        : period;
    }
    case "remove_promotion":
      return removePromotion(product);
    case "financing":
      return changeFinancing(product, change.accepted, change.note);
    case "details":
      return editDetails(product, change.details, context);
    case "videos":
      return editVideos(product, change.videos, context.videoFileUrlPrefixes);
  }
}

/**
 * Un cambio del panel sobre un producto (A1, A3, A4, A6, A9 a A12, videos): lo valida el dominio, se guarda y
 * devuelve el producto como queda. Si el cambio no cumple una regla, no se guarda nada.
 */
export function makeChangeAdminProduct({
  products,
  categories,
  clock,
  editor,
  videoFileUrlPrefixes,
}: Omit<CatalogAdminDependencies, "newProductId">) {
  return async function changeAdminProduct(
    id: string,
    change: AdminProductChange,
  ): Promise<Result<AdminProductDto, AdminProductError>> {
    const parsedId = parseProductId(id);
    if (!parsedId.ok) return err({ code: "admin_product.not_found" });
    const [[product], allCategories] = await Promise.all([
      products.findByIds([parsedId.value]),
      categories.findAll(),
    ]);
    if (product === undefined) return err({ code: "admin_product.not_found" });

    const today = businessDateOf(clock.now());
    const changed = await applyChange(product, change, {
      today,
      categories: allCategories,
      products,
      videoFileUrlPrefixes,
    });
    if (!changed.ok) return changed;
    const saved = await editor.save([changed.value]);
    if (!saved.ok) return saved;
    return ok(toAdminProductDto(changed.value, indexCategories(allCategories), today));
  };
}
