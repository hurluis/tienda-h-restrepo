import { addDays, type CalendarDate, cop, unwrap } from "@/shared/kernel";

import {
  type Category,
  type VariantGroup,
  type ProductVariant,
  createProduct,
  createPromotion,
  type Financing,
  parseCategoryId,
  parseProductId,
  parseProductReference,
  type Product,
  type ProductCondition,
  type ProductStatus,
  type ProductVideo,
  slugify,
  type Specification,
} from "../../domain";

import { STORE_CATEGORIES } from "./store-categories";

/**
 * Catálogo de demostración para desarrollar sin base de datos y para las pruebas de extremo a extremo.
 * Los productos son ficticios (no son los de la tienda real, que carga `supabase/seed.sql`) y sus fechas
 * son días relativos a "hoy", así que las ofertas y el destacado siguen vigentes cuando arranca el proceso.
 * Las fotos son las del catálogo real que ya están en `public/images/productos`.
 */
interface DemoEntry {
  readonly reference: string;
  readonly name: string;
  readonly category: string;
  readonly condition: ProductCondition;
  readonly price: number;
  readonly status?: ProductStatus;
  readonly conditionNotes?: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly specifications: readonly Specification[];
  /** Carpeta bajo `public/images/productos` y el texto alternativo de cada foto (`01.webp`, `02.webp`…). */
  readonly photos: { readonly folder: string; readonly alts: readonly string[] };
  readonly videos?: readonly ProductVideo[];
  readonly variant?: ProductVariant;
  readonly discount?: { readonly percent: number; readonly forDays: number };
  /** Días que dura el destacado a partir de hoy; empieza el día en que se creó el producto. */
  readonly featuredForDays?: number;
  readonly financing?: Financing;
  readonly createdDaysAgo: number;
}

const MF_4501_HIGHLIGHTS = [
  "45 páginas por minuto",
  "Copia, imprime y escanea hasta doble carta",
  "Dúplex automático",
];

const MF_4501_SPECIFICATIONS: readonly Specification[] = [
  { label: "Velocidad", value: "45 páginas por minuto" },
  { label: "Tamaño de papel", value: "Hasta doble carta (A3)" },
  { label: "Conectividad", value: "Red y USB" },
];

const DEMO_ENTRIES: readonly DemoEntry[] = [
  {
    reference: "MF-4501",
    name: "Multifuncional láser B/N 45 ppm A3",
    category: "impresoras-y-produccion",
    condition: "new",
    price: 15_900_000,
    description: "Multifuncional blanco y negro para papelerías y oficinas.",
    highlights: MF_4501_HIGHLIGHTS,
    specifications: MF_4501_SPECIFICATIONS,
    photos: {
      folder: "multifuncional-kyocera-ecosys-ma4000x",
      alts: [
        "Multifuncional láser, vista en perspectiva",
        "Multifuncional láser, vista frontal",
        "Multifuncional láser, vista posterior",
      ],
    },
    variant: { groupId: "demo-mf4501", options: { Condición: "Nuevo" }, position: 0 },
    discount: { percent: 8, forDays: 20 },
    financing: { accepted: true, note: "Consulta las condiciones por WhatsApp." },
    createdDaysAgo: 9,
  },
  {
    reference: "MF-4501-CN",
    name: "Multifuncional láser B/N 45 ppm A3",
    category: "impresoras-y-produccion",
    condition: "like_new",
    price: 10_400_000,
    conditionNotes: "Reacondicionada en taller. Contador: 38.200 páginas.",
    description: "La misma multifuncional, reacondicionada y con poco uso.",
    highlights: MF_4501_HIGHLIGHTS,
    specifications: MF_4501_SPECIFICATIONS,
    photos: {
      folder: "multifuncional-ricoh-aficio-mp-4001",
      alts: ["Multifuncional láser reacondicionada, vista frontal"],
    },
    variant: { groupId: "demo-mf4501", options: { Condición: "Reacondicionada" }, position: 1 },
    financing: { accepted: true, note: "" },
    createdDaysAgo: 1,
  },
  {
    reference: "MF-4501-SM",
    name: "Multifuncional láser B/N 45 ppm A3",
    category: "impresoras-y-produccion",
    condition: "used",
    price: 5_900_000,
    status: "sold_out",
    conditionNotes: "Contador: 287.000 páginas.",
    description: "La misma multifuncional, importada de segunda y revisada.",
    highlights: MF_4501_HIGHLIGHTS,
    specifications: MF_4501_SPECIFICATIONS,
    photos: {
      folder: "multifuncional-ricoh-aficio-mp-5001",
      alts: ["Multifuncional láser de segunda, vista frontal"],
    },
    variant: {
      groupId: "demo-mf4501",
      options: { Condición: "Importada de segunda" },
      position: 2,
    },
    createdDaysAgo: 20,
  },
  {
    reference: "MC-3001F",
    name: "Multifuncional color 30 ppm A3 con finalizador",
    category: "impresoras-y-produccion",
    condition: "new",
    price: 34_900_000,
    description: "Multifuncional a color con finalizador para centros de copiado.",
    highlights: ["30 páginas por minuto a color", "Finalizador con grapado", "Pantalla táctil"],
    specifications: [
      { label: "Velocidad", value: "30 páginas por minuto" },
      { label: "Impresión", value: "Láser color" },
      { label: "Tamaño de papel", value: "Hasta doble carta (A3)" },
    ],
    photos: {
      folder: "multifuncional-a-color-a3-ricoh-mp-c2003",
      alts: [
        "Multifuncional a color con finalizador, vista frontal",
        "Multifuncional a color con las bandejas abiertas",
      ],
    },
    discount: { percent: 10, forDays: 20 },
    featuredForDays: 20,
    financing: { accepted: true, note: "Consulta plazos y cuota inicial por WhatsApp." },
    createdDaysAgo: 2,
  },
  {
    reference: "IM-A4-01",
    name: "Impresora LED A4 monocromática",
    category: "impresoras-y-produccion",
    condition: "new",
    price: 2_400_000,
    status: "hidden",
    description: "Impresora monocromática de escritorio.",
    highlights: ["Impresión a doble cara", "Red y USB"],
    specifications: [
      { label: "Tamaño de papel", value: "A4" },
      { label: "Conectividad", value: "Red y USB" },
    ],
    photos: {
      folder: "impresora-led-ricoh-p-502",
      alts: ["Impresora LED, vista en perspectiva", "Impresora LED, parte trasera"],
    },
    createdDaysAgo: 5,
  },
  {
    reference: "GU-A4-01",
    name: "Guillotina de palanca A4",
    category: "guillotinas",
    condition: "new",
    price: 85_000,
    description: "Guillotina manual para cortar papel hasta tamaño A4.",
    highlights: ["Corte de palanca", "Guía deslizable y reglas"],
    specifications: [
      { label: "Tamaño de corte", value: "A4" },
      { label: "Accionamiento", value: "Manual, de palanca" },
    ],
    photos: {
      folder: "guillotina-cortadora-de-papel-a4-de-palanca",
      alts: ["Guillotina de palanca, vista superior", "Guillotina de palanca junto a su caja"],
    },
    createdDaysAgo: 12,
  },
  {
    reference: "LM-A3-01",
    name: "Laminadora térmica A3",
    category: "laminadoras",
    condition: "new",
    price: 350_000,
    description: "Laminadora térmica para documentos hasta tamaño A3.",
    highlights: ["Laminado en caliente", "Control de temperatura"],
    specifications: [
      { label: "Ancho máximo", value: "A3" },
      { label: "Tipo", value: "Térmica" },
    ],
    photos: {
      folder: "laminadora-termica-a3-yatai-yt-320",
      alts: [
        "Laminadora térmica, vista frontal",
        "Laminadora térmica, vista en perspectiva",
        "Laminadora térmica junto a su caja",
      ],
    },
    videos: [
      { kind: "youtube", source: "M7lc1UVf-VE", title: "Demostración en YouTube" },
      { kind: "vimeo", source: "76979871", title: "Demostración en Vimeo" },
    ],
    createdDaysAgo: 15,
  },
  {
    reference: "PF-A4-20",
    name: "Papel fotográfico brillante A4",
    category: "papeleria",
    condition: "new",
    price: 20_000,
    description: "Paquete de 20 hojas de papel fotográfico brillante.",
    highlights: ["20 hojas por paquete", "Acabado brillante"],
    specifications: [
      { label: "Tamaño", value: "A4" },
      { label: "Hojas por paquete", value: "20" },
    ],
    photos: {
      folder: "papel-fotografico-brillante-jojo-a4-200-g-20-hojas",
      alts: [
        "Paquete de papel fotográfico, vista frontal",
        "Paquete de papel fotográfico, vista en perspectiva",
        "Paquete de papel fotográfico, reverso",
      ],
    },
    discount: { percent: 15, forDays: 12 },
    createdDaysAgo: 6,
  },
];

function toProduct(entry: DemoEntry, today: CalendarDate): Product {
  const price = cop(entry.price);
  const createdOn = addDays(today, -entry.createdDaysAgo);
  return unwrap(
    createProduct({
      id: unwrap(parseProductId(entry.reference.toLowerCase())),
      reference: unwrap(parseProductReference(entry.reference)),
      slug: slugify(`${entry.name} ${entry.reference}`),
      name: entry.name,
      categoryId: unwrap(parseCategoryId(entry.category)),
      price,
      condition: entry.condition,
      conditionNotes: entry.conditionNotes ?? "",
      status: entry.status ?? "available",
      description: entry.description,
      highlights: entry.highlights,
      specifications: entry.specifications,
      images: entry.photos.alts.map((alt, index) => ({
        src: `/images/productos/${entry.photos.folder}/${String(index + 1).padStart(2, "0")}.webp`,
        alt,
      })),
      videos: entry.videos ?? [],
      variant: entry.variant ?? null,
      promotion:
        entry.discount === undefined
          ? null
          : unwrap(
              createPromotion(
                price,
                { kind: "percentage", percent: entry.discount.percent },
                { startsOn: null, endsOn: addDays(today, entry.discount.forDays) },
                today,
              ),
            ),
      featured:
        entry.featuredForDays === undefined
          ? null
          : { since: createdOn, until: addDays(today, entry.featuredForDays) },
      financing: entry.financing ?? { accepted: false, note: "" },
      createdOn,
    }),
  );
}

/** Construye el catálogo de demostración validando cada producto con las reglas del dominio. */
export function buildDemoCatalog(today: CalendarDate): {
  products: Product[];
  categories: Category[];
  variantGroups: VariantGroup[];
} {
  return {
    categories: [...STORE_CATEGORIES],
    variantGroups: [
      {
        id: "demo-mf4501",
        name: "Multifuncional 45 ppm",
        dimensions: ["Condición"],
        createdOn: today,
      },
    ],
    products: DEMO_ENTRIES.map((entry) => toProduct(entry, today)),
  };
}
