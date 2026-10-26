import { calendarDate, cop, unwrap } from "@/shared/kernel";

import {
  type Category,
  type Product,
  parseCategoryId,
  parseProductId,
  parseProductReference,
  parseSlug,
} from "../domain";

/** Producto válido con valores por defecto; cada prueba cambia solo lo que le importa. */
export function aProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: unwrap(parseProductId("p-1")),
    reference: unwrap(parseProductReference("MF-4501")),
    slug: unwrap(parseSlug("multifuncional-laser-mf-4501")),
    name: "Multifuncional láser B/N 45 ppm A3",
    categoryId: unwrap(parseCategoryId("multifuncionales")),
    price: cop(15_900_000),
    condition: "new",
    conditionNotes: "",
    status: "available",
    description: "Multifuncional para papelerías.",
    highlights: ["45 páginas por minuto"],
    specifications: [{ label: "Velocidad", value: "45 ppm" }],
    images: [
      {
        src: "/images/productos/multifuncional-kyocera-ecosys-ma4000x/01.webp",
        alt: "Multifuncional",
      },
    ],
    videos: [],
    modelKey: "mf4501",
    promotion: null,
    featured: null,
    financing: { accepted: false, note: "" },
    createdOn: calendarDate("2026-10-01"),
    ...overrides,
  };
}

export function aCategory(overrides: Partial<Category> = {}): Category {
  return {
    id: unwrap(parseCategoryId("multifuncionales")),
    slug: unwrap(parseSlug("multifuncionales")),
    name: "Multifuncionales",
    position: 1,
    imageSrc: null,
    ...overrides,
  };
}

export const productId = (value: string) => unwrap(parseProductId(value));
export const categoryId = (value: string) => unwrap(parseCategoryId(value));
export const reference = (value: string) => unwrap(parseProductReference(value));
export const slug = (value: string) => unwrap(parseSlug(value));
