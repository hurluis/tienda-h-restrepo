import type {
  AdminProductChange,
  AdminProductDetailsInput,
  AdminProductQuery,
  BulkDiscountInput,
  BulkRemovalInput,
  BulkTarget,
  ImageInput,
  NewAdminProductInput,
  PromotionPeriodInput,
  VideoInput,
} from "../../application";
import {
  type DiscountInput,
  PRODUCT_CONDITIONS,
  PRODUCT_STATUSES,
  type ProductCondition,
  type ProductStatus,
} from "../../domain";

/*
 * Traducción entre los formularios del panel y las entradas de los casos de uso. Los componentes
 * escriben estos nombres de campo y la Server Action los lee con estas funciones: un solo lugar para
 * que no se desalineen. Todo lo que llega del navegador se trata como texto no confiable; un valor
 * desconocido devuelve `null` (formulario alterado) y lo demás lo valida el dominio.
 */

export const ADMIN_FIELDS = {
  productId: "productId",
  change: "change",
  price: "price",
  removePromotion: "removePromotion",
  status: "status",
  condition: "condition",
  conditionNotes: "conditionNotes",
  featuredUntil: "featuredUntil",
  discountKind: "discountKind",
  discountValue: "discountValue",
  startsOn: "startsOn",
  endsOn: "endsOn",
  financingAccepted: "financingAccepted",
  financingNote: "financingNote",
  name: "name",
  categoryId: "categoryId",
  reference: "reference",
  description: "description",
  highlights: "highlights",
  specifications: "specifications",
  modelKey: "modelKey",
  imageSrc: "imageSrc",
  imageAlt: "imageAlt",
  videoUrl: "videoUrl",
  videoTitle: "videoTitle",
  photo: "photo",
  operation: "operation",
  target: "target",
  productIds: "productIds",
} as const;

const F = ADMIN_FIELDS;

const text = (formData: FormData, field: string): string => {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
};

const texts = (formData: FormData, field: string): string[] =>
  formData.getAll(field).flatMap((value) => (typeof value === "string" ? [value] : []));

const optionalText = (value: string): string | null => (value.trim() === "" ? null : value);

const oneOf = <T extends string>(options: readonly T[], value: string): T | null =>
  options.find((option) => option === value) ?? null;

/**
 * Pesos como se escriben en Colombia ("$ 1.234.500", "1234500", "1.500.000,00"): el punto separa miles y la
 * coma los centavos, que solo se aceptan en cero (los precios son enteros). Cualquier otra cosa no es un
 * número: así "1,500,000" o "12,5" no se convierten en silencio en otro precio.
 */
export function parseAmount(value: string): number {
  const [whole = "", cents, ...rest] = value.replace(/[\s$]/g, "").split(",");
  if (rest.length > 0 || (cents !== undefined && !/^0+$/.test(cents))) return Number.NaN;
  const digits = whole.replace(/\.(?=\d{3}(?:\.|$))/g, "");
  return /^\d+$/.test(digits) ? Number(digits) : Number.NaN;
}

/** "15", "15 %" o "12,5" (este último lo rechaza el dominio: el porcentaje es entero). */
export function parsePercent(value: string): number {
  const cleaned = value.replace(/[\s%]/g, "").replace(",", ".");
  return cleaned === "" ? Number.NaN : Number(cleaned);
}

export type DiscountKind = DiscountInput["kind"];

export const toDiscountInput = (kind: DiscountKind, value: string): DiscountInput =>
  kind === "percentage"
    ? { kind, percent: parsePercent(value) }
    : { kind, price: parseAmount(value) };

const lines = (value: string): string[] =>
  value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

/** Una especificación por línea, "Nombre: valor". Una línea sin dos puntos queda sin valor y el dominio la marca. */
export function parseSpecifications(value: string): { label: string; value: string }[] {
  return lines(value).map((line) => {
    const colon = line.indexOf(":");
    return colon === -1
      ? { label: line, value: "" }
      : { label: line.slice(0, colon).trim(), value: line.slice(colon + 1).trim() };
  });
}

export const formatSpecifications = (
  specifications: readonly { readonly label: string; readonly value: string }[],
): string => specifications.map((spec) => `${spec.label}: ${spec.value}`).join("\n");

function readImages(formData: FormData): ImageInput[] {
  const alts = texts(formData, F.imageAlt);
  return texts(formData, F.imageSrc).map((src, index) => ({ src, alt: alts[index] ?? "" }));
}

/** Cada enlace con su título, en el orden de la lista. Una fila sin enlace se ignora. */
function readVideos(formData: FormData): VideoInput[] {
  const titles = texts(formData, F.videoTitle);
  return texts(formData, F.videoUrl).flatMap((url, index) =>
    url.trim() === "" ? [] : [{ url, title: titles[index] ?? "" }],
  );
}

function readDiscount(formData: FormData): DiscountInput | null {
  const kind = oneOf(["percentage", "final_price"] as const, text(formData, F.discountKind));
  return kind === null ? null : toDiscountInput(kind, text(formData, F.discountValue));
}

const readPeriod = (formData: FormData): PromotionPeriodInput => ({
  startsOn: optionalText(text(formData, F.startsOn)),
  endsOn: text(formData, F.endsOn),
});

function readDetails(formData: FormData): AdminProductDetailsInput {
  return {
    name: text(formData, F.name),
    categoryId: text(formData, F.categoryId),
    reference: text(formData, F.reference),
    description: text(formData, F.description),
    highlights: lines(text(formData, F.highlights)),
    specifications: parseSpecifications(text(formData, F.specifications)),
    images: readImages(formData),
    modelKey: optionalText(text(formData, F.modelKey)),
  };
}

function readChange(formData: FormData): AdminProductChange | null {
  switch (text(formData, F.change)) {
    case "price":
      return {
        kind: "price",
        price: parseAmount(text(formData, F.price)),
        removePromotion: text(formData, F.removePromotion) === "on",
      };
    case "status": {
      const status = oneOf<ProductStatus>(PRODUCT_STATUSES, text(formData, F.status));
      return status === null ? null : { kind: "status", status };
    }
    case "condition": {
      const condition = oneOf<ProductCondition>(PRODUCT_CONDITIONS, text(formData, F.condition));
      return condition === null
        ? null
        : { kind: "condition", condition, conditionNotes: text(formData, F.conditionNotes) };
    }
    case "feature":
      return { kind: "feature", until: optionalText(text(formData, F.featuredUntil)) };
    case "unfeature":
      return { kind: "unfeature" };
    case "promotion": {
      const discount = readDiscount(formData);
      return discount === null
        ? null
        : {
            kind: "promotion",
            discount,
            period: readPeriod(formData),
          };
    }
    case "remove_promotion":
      return { kind: "remove_promotion" };
    case "financing":
      return {
        kind: "financing",
        accepted: text(formData, F.financingAccepted) === "on",
        note: text(formData, F.financingNote),
      };
    case "details":
      return { kind: "details", details: readDetails(formData) };
    case "videos":
      return { kind: "videos", videos: readVideos(formData) };
    default:
      return null;
  }
}

export interface ProductChangeRequest {
  readonly productId: string;
  readonly change: AdminProductChange;
}

/** Formularios de la lista y del editor: qué producto y qué cambio. */
export function readProductChange(formData: FormData): ProductChangeRequest | null {
  const productId = text(formData, F.productId).trim();
  const change = readChange(formData);
  return productId === "" || change === null ? null : { productId, change };
}

/** Formulario de producto nuevo (A2). */
export function readNewProduct(formData: FormData): NewAdminProductInput | null {
  const written = text(formData, F.condition);
  const condition = written === "" ? "new" : oneOf(PRODUCT_CONDITIONS, written);
  if (condition === null) return null;
  return {
    name: text(formData, F.name),
    price: parseAmount(text(formData, F.price)),
    categoryId: text(formData, F.categoryId),
    images: readImages(formData),
    condition,
    conditionNotes: text(formData, F.conditionNotes),
    reference: text(formData, F.reference),
    description: text(formData, F.description),
  };
}

export type BulkRequest =
  | { readonly operation: "apply"; readonly input: BulkDiscountInput }
  | { readonly operation: "remove"; readonly input: BulkRemovalInput };

function readTarget(formData: FormData): BulkTarget | null {
  switch (text(formData, F.target)) {
    case "category":
      return { categoryId: text(formData, F.categoryId) };
    case "selection":
      return { productIds: texts(formData, F.productIds) };
    default:
      return null;
  }
}

/** Formulario de descuento a varios (A13): aplicar o quitar, a una categoría o a una selección. */
export function readBulkRequest(formData: FormData): BulkRequest | null {
  const target = readTarget(formData);
  if (target === null) return null;
  switch (text(formData, F.operation)) {
    case "apply": {
      const discount = readDiscount(formData);
      return discount === null
        ? null
        : {
            operation: "apply",
            input: {
              target,
              discount,
              period: readPeriod(formData),
            },
          };
    }
    case "remove":
      return { operation: "remove", input: { target } };
    default:
      return null;
  }
}

/** La foto que sube el panel, ya reducida en el navegador. */
export async function readPhotoUpload(
  formData: FormData,
): Promise<{ readonly bytes: Uint8Array; readonly contentType: string } | null> {
  const photo = formData.get(F.photo);
  if (!(photo instanceof Blob)) return null;
  return { bytes: new Uint8Array(await photo.arrayBuffer()), contentType: photo.type };
}

type SearchParams = Readonly<Record<string, string | string[] | undefined>>;

const firstParam = (value: string | string[] | undefined): string =>
  (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

/** Nombre de cada filtro de la lista en la URL. */
const LIST_PARAMS = [
  ["search", "q"],
  ["categoryId", "categoria"],
  ["status", "estado"],
  ["condition", "condicion"],
] as const satisfies readonly (readonly [keyof AdminProductQuery, string])[];

/** Filtros de la lista del panel en la URL (`?q=toner&estado=hidden`), para que sobrevivan al volver. */
export function readAdminListQuery(params: SearchParams): AdminProductQuery {
  const search = firstParam(params.q).slice(0, 80);
  const categoryId = firstParam(params.categoria);
  return {
    search: search === "" ? undefined : search,
    categoryId: categoryId === "" ? undefined : categoryId,
    status: oneOf(PRODUCT_STATUSES, firstParam(params.estado)) ?? undefined,
    condition: oneOf(PRODUCT_CONDITIONS, firstParam(params.condicion)) ?? undefined,
  };
}

/** La consulta como `?…` (vacío si no hay filtros). */
export function adminListSearch(query: AdminProductQuery): string {
  const params = new URLSearchParams();
  for (const [key, param] of LIST_PARAMS) {
    const value = query[key]?.trim();
    if (value !== undefined && value !== "") params.set(param, value);
  }
  const search = params.toString();
  return search === "" ? "" : `?${search}`;
}
