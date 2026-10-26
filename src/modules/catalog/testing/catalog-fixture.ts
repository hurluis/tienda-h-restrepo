import { calendarDate, cop } from "@/shared/kernel";

import { aCategory, aProduct, categoryId, productId, reference, slug } from "./product-builder";

/** Mini catálogo para las pruebas de casos de uso. Hoy es 2026-10-16 en Bogotá. */
export const TODAY_INSTANT = "2026-10-16T15:00:00Z";

export const categories = [
  aCategory({
    id: categoryId("multifuncionales"),
    slug: slug("multifuncionales"),
    name: "Multifuncionales",
    position: 1,
  }),
  aCategory({
    id: categoryId("toneres-y-suministros"),
    slug: slug("toneres-y-suministros"),
    name: "Tóneres y suministros",
    position: 2,
  }),
];

const multifuncionales = categoryId("multifuncionales");
const suministros = categoryId("toneres-y-suministros");

export const mfNew = aProduct({
  id: productId("mf-new"),
  reference: reference("MF-4501"),
  slug: slug("mf-4501"),
  price: cop(15_900_000),
  modelKey: "mf4501",
  categoryId: multifuncionales,
  createdOn: calendarDate("2026-10-01"),
  financing: { accepted: true, note: "Consulta por WhatsApp." },
});

export const mfLikeNew = aProduct({
  id: productId("mf-like-new"),
  reference: reference("MF-4501-CN"),
  slug: slug("mf-4501-cn"),
  condition: "like_new",
  conditionNotes: "Contador: 38.200 páginas.",
  price: cop(10_400_000),
  modelKey: "mf4501",
  categoryId: multifuncionales,
  createdOn: calendarDate("2026-10-15"),
});

export const mfUsedSoldOut = aProduct({
  id: productId("mf-used"),
  reference: reference("MF-4501-SM"),
  slug: slug("mf-4501-sm"),
  condition: "used",
  price: cop(5_900_000),
  status: "sold_out",
  modelKey: "mf4501",
  categoryId: multifuncionales,
  createdOn: calendarDate("2026-09-20"),
});

export const tonerOnSale = aProduct({
  id: productId("toner"),
  reference: reference("TN-401"),
  slug: slug("toner-tn-401"),
  name: "Tóner negro alto rendimiento",
  price: cop(289_000),
  promotion: { price: cop(245_700), startsOn: null, endsOn: calendarDate("2026-10-31") },
  modelKey: null,
  categoryId: suministros,
  createdOn: calendarDate("2026-10-10"),
});

export const featuredMfp = aProduct({
  id: productId("mf-featured"),
  reference: reference("MC-3001F"),
  slug: slug("mc-3001f"),
  name: "Multifuncional color 30 ppm con finalizador",
  price: cop(34_900_000),
  promotion: { price: cop(31_410_000), startsOn: null, endsOn: calendarDate("2026-10-20") },
  featured: { since: calendarDate("2026-10-12"), until: calendarDate("2026-10-30") },
  modelKey: null,
  categoryId: multifuncionales,
  createdOn: calendarDate("2026-10-12"),
});

export const hiddenProduct = aProduct({
  id: productId("hidden"),
  reference: reference("HID-1"),
  slug: slug("oculto"),
  status: "hidden",
  featured: { since: calendarDate("2026-10-16"), until: null },
  modelKey: "mf4501",
  categoryId: multifuncionales,
  createdOn: calendarDate("2026-10-16"),
});

export const products = [mfNew, mfLikeNew, mfUsedSoldOut, tonerOnSale, featuredMfp, hiddenProduct];
