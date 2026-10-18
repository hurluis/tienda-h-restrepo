import type { ProductCondition } from "../../domain";

/**
 * Catálogo de ejemplo del prototipo aprobado (30 productos). Los datos son ilustrativos:
 * se reemplazan por los reales cuando el dueño los cargue desde el panel.
 * Las fechas se expresan en días relativos a "hoy" para que las ofertas sigan vigentes en desarrollo.
 */
export interface ProductSeed {
  readonly reference: string;
  readonly modelKey: string;
  readonly name: string;
  readonly category: string;
  readonly condition: ProductCondition;
  readonly price: number;
  /** Nombre base del render en public/images/products (sin vista ni extensión). */
  readonly image: string;
  readonly status: "available" | "sold_out";
  readonly featuredForDays: number | null;
  readonly promotion: { readonly percent: number; readonly forDays: number } | null;
  readonly financing: { readonly accepted: boolean; readonly note: string };
  readonly conditionNotes: string;
  readonly createdDaysAgo: number;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly specifications: readonly { readonly label: string; readonly value: string }[];
}

export const PRODUCT_SEED: readonly ProductSeed[] = [
  {
    reference: "MC-3001F",
    modelKey: "mc3001f",
    name: "Multifuncional color 30 ppm A3 con finalizador",
    category: "multifuncionales",
    condition: "new",
    price: 34900000,
    image: "mfp-office-finisher",
    status: "available",
    featuredForDays: 20,
    promotion: {
      percent: 10,
      forDays: 20,
    },
    financing: {
      accepted: true,
      note: "Consulta plazos y cuota inicial por WhatsApp.",
    },
    conditionNotes: "",
    createdDaysAgo: 2,
    description:
      "Multifuncional a color para centros de copiado con mucho volumen: copia, imprime y escanea hasta doble carta, y entrega los trabajos grapados.",
    highlights: [
      "30 páginas por minuto a color y blanco y negro",
      "Finalizador con grapado y dos bandejas de salida",
      "Papel hasta 300 g/m² para portadas y piezas comerciales",
      "Pantalla táctil de 10 pulgadas",
    ],
    specifications: [
      {
        label: "Velocidad",
        value: "30 páginas por minuto a color y B/N",
      },
      {
        label: "Funciones",
        value: "Copia, impresión y escáner a color",
      },
      {
        label: "Impresión",
        value: "Láser color",
      },
      {
        label: "Tamaño de papel",
        value: "Hasta doble carta (A3)",
      },
      {
        label: "Gramaje máximo",
        value: "300 g/m²",
      },
      {
        label: "Pantalla",
        value: "Táctil de 10 pulgadas",
      },
      {
        label: "Conectividad",
        value: "Red, USB y Wi-Fi",
      },
      {
        label: "Volumen mensual recomendado",
        value: "27.000 páginas",
      },
      {
        label: "Finalizador",
        value: "Grapado en esquina, 2 bandejas",
      },
    ],
  },
  {
    reference: "MC-3001",
    modelKey: "mc3001",
    name: "Multifuncional color 30 ppm A3",
    category: "multifuncionales",
    condition: "new",
    price: 27800000,
    image: "mfp-office-color",
    status: "available",
    featuredForDays: null,
    promotion: {
      percent: 12,
      forDays: 14,
    },
    financing: {
      accepted: true,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 6,
    description:
      "Multifuncional a color para oficina y papelería: copias, impresiones y escaneos a color hasta doble carta.",
    highlights: [
      "30 páginas por minuto a color",
      "Hasta doble carta (A3)",
      "Escáner a color con alimentador de 100 hojas",
      "Pantalla táctil de 10 pulgadas",
    ],
    specifications: [
      {
        label: "Velocidad",
        value: "30 páginas por minuto a color y B/N",
      },
      {
        label: "Funciones",
        value: "Copia, impresión y escáner a color",
      },
      {
        label: "Impresión",
        value: "Láser color",
      },
      {
        label: "Tamaño de papel",
        value: "Hasta doble carta (A3)",
      },
      {
        label: "Gramaje máximo",
        value: "300 g/m²",
      },
      {
        label: "Pantalla",
        value: "Táctil de 10 pulgadas",
      },
      {
        label: "Conectividad",
        value: "Red, USB y Wi-Fi",
      },
      {
        label: "Volumen mensual recomendado",
        value: "27.000 páginas",
      },
    ],
  },
  {
    reference: "MC-2501-CN",
    modelKey: "mc2501",
    name: "Multifuncional color 25 ppm A3",
    category: "multifuncionales",
    condition: "like_new",
    price: 13200000,
    image: "mfp-office-color",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: true,
      note: "",
    },
    conditionNotes:
      "Reacondicionada en taller. Contador: 61.300 páginas. Unidades de imagen y rodillos nuevos.",
    createdDaysAgo: 3,
    description:
      "Multifuncional a color reacondicionada, lista para trabajar en una papelería o una oficina.",
    highlights: [
      "25 páginas por minuto a color",
      "Hasta doble carta (A3)",
      "Revisada y probada en taller",
      "Pieza única",
    ],
    specifications: [
      {
        label: "Velocidad",
        value: "25 páginas por minuto a color y B/N",
      },
      {
        label: "Funciones",
        value: "Copia, impresión y escáner a color",
      },
      {
        label: "Impresión",
        value: "Láser color",
      },
      {
        label: "Tamaño de papel",
        value: "Hasta doble carta (A3)",
      },
      {
        label: "Gramaje máximo",
        value: "300 g/m²",
      },
      {
        label: "Pantalla",
        value: "Táctil de 10 pulgadas",
      },
      {
        label: "Conectividad",
        value: "Red, USB y Wi-Fi",
      },
      {
        label: "Volumen mensual recomendado",
        value: "22.500 páginas",
      },
    ],
  },
  {
    reference: "MF-5501",
    modelKey: "mf5501",
    name: "Multifuncional láser B/N 55 ppm A3",
    category: "multifuncionales",
    condition: "new",
    price: 21500000,
    image: "mfp-office",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: true,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 15,
    description: "Multifuncional blanco y negro de alto volumen para centros de copiado.",
    highlights: [
      "55 páginas por minuto",
      "Bandejas para 2.100 hojas",
      "Dúplex y escáner automáticos",
      "Ideal para alto volumen diario",
    ],
    specifications: [
      {
        label: "Velocidad",
        value: "55 páginas por minuto",
      },
      {
        label: "Funciones",
        value: "Copia, impresión y escáner a color",
      },
      {
        label: "Impresión",
        value: "Láser blanco y negro",
      },
      {
        label: "Tamaño de papel",
        value: "Hasta doble carta (A3)",
      },
      {
        label: "Dúplex",
        value: "Automático",
      },
      {
        label: "Alimentador de documentos",
        value: "100 hojas",
      },
      {
        label: "Conectividad",
        value: "Red, USB y Wi-Fi",
      },
      {
        label: "Volumen mensual recomendado",
        value: "55.000 páginas",
      },
    ],
  },
  {
    reference: "MF-5501-SM",
    modelKey: "mf5501",
    name: "Multifuncional láser B/N 55 ppm A3",
    category: "multifuncionales",
    condition: "used",
    price: 6900000,
    image: "mfp-office-used",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes:
      "Contador: 412.000 páginas. Funciona correctamente. Rayón leve en la tapa del alimentador.",
    createdDaysAgo: 4,
    description: "Multifuncional de alto volumen usada y revisada, a un precio para empezar.",
    highlights: [
      "55 páginas por minuto",
      "Revisada en taller",
      "Detalle estético en la tapa",
      "Pieza única",
    ],
    specifications: [
      {
        label: "Velocidad",
        value: "55 páginas por minuto",
      },
      {
        label: "Funciones",
        value: "Copia, impresión y escáner a color",
      },
      {
        label: "Impresión",
        value: "Láser blanco y negro",
      },
      {
        label: "Tamaño de papel",
        value: "Hasta doble carta (A3)",
      },
      {
        label: "Dúplex",
        value: "Automático",
      },
      {
        label: "Alimentador de documentos",
        value: "100 hojas",
      },
      {
        label: "Conectividad",
        value: "Red, USB y Wi-Fi",
      },
      {
        label: "Volumen mensual recomendado",
        value: "55.000 páginas",
      },
    ],
  },
  {
    reference: "MF-4501",
    modelKey: "mf4501",
    name: "Multifuncional láser B/N 45 ppm A3",
    category: "multifuncionales",
    condition: "new",
    price: 15900000,
    image: "mfp-office",
    status: "available",
    featuredForDays: null,
    promotion: {
      percent: 8,
      forDays: 18,
    },
    financing: {
      accepted: true,
      note: "Consulta las condiciones por WhatsApp.",
    },
    conditionNotes: "",
    createdDaysAgo: 9,
    description: "Multifuncional blanco y negro para papelerías y oficinas con volumen medio.",
    highlights: [
      "45 páginas por minuto",
      "Copia, imprime y escanea hasta doble carta",
      "Dúplex automático",
      "Escáner en red",
    ],
    specifications: [
      {
        label: "Velocidad",
        value: "45 páginas por minuto",
      },
      {
        label: "Funciones",
        value: "Copia, impresión y escáner a color",
      },
      {
        label: "Impresión",
        value: "Láser blanco y negro",
      },
      {
        label: "Tamaño de papel",
        value: "Hasta doble carta (A3)",
      },
      {
        label: "Dúplex",
        value: "Automático",
      },
      {
        label: "Alimentador de documentos",
        value: "100 hojas",
      },
      {
        label: "Conectividad",
        value: "Red, USB y Wi-Fi",
      },
      {
        label: "Volumen mensual recomendado",
        value: "45.000 páginas",
      },
    ],
  },
  {
    reference: "MF-4501-CN",
    modelKey: "mf4501",
    name: "Multifuncional láser B/N 45 ppm A3",
    category: "multifuncionales",
    condition: "like_new",
    price: 10400000,
    image: "mfp-office",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: true,
      note: "",
    },
    conditionNotes:
      "Reacondicionada en taller. Contador: 38.200 páginas. Unidad de imagen y rodillos nuevos.",
    createdDaysAgo: 1,
    description: "La misma multifuncional de 45 ppm, reacondicionada y con poco uso.",
    highlights: [
      "45 páginas por minuto",
      "Pocas páginas impresas",
      "Revisada y probada en taller",
      "Pieza única",
    ],
    specifications: [
      {
        label: "Velocidad",
        value: "45 páginas por minuto",
      },
      {
        label: "Funciones",
        value: "Copia, impresión y escáner a color",
      },
      {
        label: "Impresión",
        value: "Láser blanco y negro",
      },
      {
        label: "Tamaño de papel",
        value: "Hasta doble carta (A3)",
      },
      {
        label: "Dúplex",
        value: "Automático",
      },
      {
        label: "Alimentador de documentos",
        value: "100 hojas",
      },
      {
        label: "Conectividad",
        value: "Red, USB y Wi-Fi",
      },
      {
        label: "Volumen mensual recomendado",
        value: "45.000 páginas",
      },
    ],
  },
  {
    reference: "MF-4501-SM",
    modelKey: "mf4501",
    name: "Multifuncional láser B/N 45 ppm A3",
    category: "multifuncionales",
    condition: "used",
    price: 5900000,
    image: "mfp-office-used",
    status: "sold_out",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "Contador: 287.000 páginas. Funciona correctamente.",
    createdDaysAgo: 20,
    description: "Multifuncional usada y revisada.",
    highlights: ["45 páginas por minuto", "Revisada en taller", "Pieza única"],
    specifications: [
      {
        label: "Velocidad",
        value: "45 páginas por minuto",
      },
      {
        label: "Funciones",
        value: "Copia, impresión y escáner a color",
      },
      {
        label: "Impresión",
        value: "Láser blanco y negro",
      },
      {
        label: "Tamaño de papel",
        value: "Hasta doble carta (A3)",
      },
      {
        label: "Dúplex",
        value: "Automático",
      },
      {
        label: "Alimentador de documentos",
        value: "100 hojas",
      },
      {
        label: "Conectividad",
        value: "Red, USB y Wi-Fi",
      },
      {
        label: "Volumen mensual recomendado",
        value: "45.000 páginas",
      },
    ],
  },
  {
    reference: "MF-3501-SM",
    modelKey: "mf3501",
    name: "Multifuncional láser B/N 35 ppm A3",
    category: "multifuncionales",
    condition: "used",
    price: 4850000,
    image: "mfp-office-used",
    status: "available",
    featuredForDays: null,
    promotion: {
      percent: 6,
      forDays: 9,
    },
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "Contador: 198.000 páginas. Tóner al 60 %. Detalle en la bandeja lateral.",
    createdDaysAgo: 5,
    description: "Una opción económica para empezar un punto de copias.",
    highlights: ["35 páginas por minuto", "Hasta doble carta", "Revisada en taller", "Pieza única"],
    specifications: [
      {
        label: "Velocidad",
        value: "35 páginas por minuto",
      },
      {
        label: "Funciones",
        value: "Copia, impresión y escáner a color",
      },
      {
        label: "Impresión",
        value: "Láser blanco y negro",
      },
      {
        label: "Tamaño de papel",
        value: "Hasta doble carta (A3)",
      },
      {
        label: "Dúplex",
        value: "Automático",
      },
      {
        label: "Alimentador de documentos",
        value: "100 hojas",
      },
      {
        label: "Conectividad",
        value: "Red, USB y Wi-Fi",
      },
      {
        label: "Volumen mensual recomendado",
        value: "35.000 páginas",
      },
    ],
  },
  {
    reference: "ME-4001",
    modelKey: "me4001",
    name: "Multifuncional de escritorio B/N 40 ppm",
    category: "multifuncionales",
    condition: "new",
    price: 2890000,
    image: "mfp-desk",
    status: "available",
    featuredForDays: null,
    promotion: {
      percent: 10,
      forDays: 12,
    },
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 8,
    description: "Multifuncional compacta para oficina pequeña o punto de copias.",
    highlights: ["40 páginas por minuto", "Carta y oficio", "Wi-Fi y red", "Dúplex automático"],
    specifications: [
      {
        label: "Velocidad",
        value: "40 páginas por minuto",
      },
      {
        label: "Funciones",
        value: "Copia, impresión y escáner",
      },
      {
        label: "Impresión",
        value: "Láser blanco y negro",
      },
      {
        label: "Tamaño de papel",
        value: "Carta y oficio",
      },
      {
        label: "Dúplex",
        value: "Automático",
      },
      {
        label: "Conectividad",
        value: "Wi-Fi, red y USB",
      },
    ],
  },
  {
    reference: "ME-4001-CN",
    modelKey: "me4001",
    name: "Multifuncional de escritorio B/N 40 ppm",
    category: "multifuncionales",
    condition: "like_new",
    price: 1950000,
    image: "mfp-desk",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "Reacondicionada. Contador: 9.800 páginas.",
    createdDaysAgo: 2,
    description: "Multifuncional de escritorio reacondicionada con muy poco uso.",
    highlights: ["40 páginas por minuto", "Muy poco uso", "Pieza única"],
    specifications: [
      {
        label: "Velocidad",
        value: "40 páginas por minuto",
      },
      {
        label: "Funciones",
        value: "Copia, impresión y escáner",
      },
      {
        label: "Impresión",
        value: "Láser blanco y negro",
      },
      {
        label: "Tamaño de papel",
        value: "Carta y oficio",
      },
      {
        label: "Dúplex",
        value: "Automático",
      },
      {
        label: "Conectividad",
        value: "Wi-Fi, red y USB",
      },
    ],
  },
  {
    reference: "ME-3301C",
    modelKey: "me3301c",
    name: "Multifuncional de escritorio color 33 ppm",
    category: "multifuncionales",
    condition: "new",
    price: 4650000,
    image: "mfp-desk-dark",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: true,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 12,
    description:
      "Multifuncional a color de escritorio para oficinas que imprimen material comercial.",
    highlights: ["33 páginas por minuto a color", "Carta y oficio", "Wi-Fi, red y USB"],
    specifications: [
      {
        label: "Velocidad",
        value: "33 páginas por minuto",
      },
      {
        label: "Funciones",
        value: "Copia, impresión y escáner",
      },
      {
        label: "Impresión",
        value: "Láser color",
      },
      {
        label: "Tamaño de papel",
        value: "Carta y oficio",
      },
      {
        label: "Dúplex",
        value: "Automático",
      },
      {
        label: "Conectividad",
        value: "Wi-Fi, red y USB",
      },
    ],
  },
  {
    reference: "IL-4001",
    modelKey: "il4001",
    name: "Impresora láser B/N 40 ppm dúplex",
    category: "impresoras",
    condition: "new",
    price: 1390000,
    image: "printer-laser",
    status: "available",
    featuredForDays: null,
    promotion: {
      percent: 7,
      forDays: 16,
    },
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 10,
    description: "Impresora láser monocromática para oficina con impresión a doble cara.",
    highlights: ["40 páginas por minuto", "Dúplex automático", "Red y Wi-Fi"],
    specifications: [
      {
        label: "Velocidad",
        value: "40 páginas por minuto",
      },
      {
        label: "Impresión",
        value: "Láser blanco y negro",
      },
      {
        label: "Dúplex",
        value: "Automático",
      },
      {
        label: "Bandeja de entrada",
        value: "250 hojas",
      },
      {
        label: "Conectividad",
        value: "Red y Wi-Fi",
      },
    ],
  },
  {
    reference: "IL-4001-SM",
    modelKey: "il4001",
    name: "Impresora láser B/N 40 ppm dúplex",
    category: "impresoras",
    condition: "used",
    price: 690000,
    image: "printer-laser",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "Contador: 54.000 páginas. Funciona correctamente.",
    createdDaysAgo: 7,
    description: "Impresora láser usada y revisada.",
    highlights: ["40 páginas por minuto", "Revisada en taller", "Pieza única"],
    specifications: [
      {
        label: "Velocidad",
        value: "40 páginas por minuto",
      },
      {
        label: "Impresión",
        value: "Láser blanco y negro",
      },
      {
        label: "Dúplex",
        value: "Automático",
      },
      {
        label: "Bandeja de entrada",
        value: "250 hojas",
      },
      {
        label: "Conectividad",
        value: "Red y Wi-Fi",
      },
    ],
  },
  {
    reference: "IL-6001",
    modelKey: "il6001",
    name: "Impresora láser B/N 60 ppm alto volumen",
    category: "impresoras",
    condition: "new",
    price: 4980000,
    image: "printer-laser",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: true,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 18,
    description: "Impresora láser para grupos de trabajo con alto volumen mensual.",
    highlights: ["60 páginas por minuto", "Bandeja de 550 hojas", "Dúplex automático"],
    specifications: [
      {
        label: "Velocidad",
        value: "60 páginas por minuto",
      },
      {
        label: "Impresión",
        value: "Láser blanco y negro",
      },
      {
        label: "Dúplex",
        value: "Automático",
      },
      {
        label: "Bandeja de entrada",
        value: "250 hojas",
      },
      {
        label: "Conectividad",
        value: "Red y Wi-Fi",
      },
    ],
  },
  {
    reference: "IC-2701",
    modelKey: "ic2701",
    name: "Impresora láser color 27 ppm",
    category: "impresoras",
    condition: "new",
    price: 2650000,
    image: "printer-laser-white",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 11,
    description: "Impresora láser a color para documentos y material comercial.",
    highlights: ["27 páginas por minuto", "Color y blanco y negro", "Dúplex automático"],
    specifications: [
      {
        label: "Velocidad",
        value: "27 páginas por minuto",
      },
      {
        label: "Impresión",
        value: "Láser color",
      },
      {
        label: "Dúplex",
        value: "Automático",
      },
      {
        label: "Bandeja de entrada",
        value: "250 hojas",
      },
      {
        label: "Conectividad",
        value: "Red y Wi-Fi",
      },
    ],
  },
  {
    reference: "IC-3501-CN",
    modelKey: "ic3501",
    name: "Impresora láser color 35 ppm",
    category: "impresoras",
    condition: "like_new",
    price: 2150000,
    image: "printer-laser-white",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "Reacondicionada. Contador: 22.400 páginas. Tóneres al 80 %.",
    createdDaysAgo: 3,
    description: "Impresora láser color reacondicionada.",
    highlights: ["35 páginas por minuto", "Tóneres incluidos", "Pieza única"],
    specifications: [
      {
        label: "Velocidad",
        value: "35 páginas por minuto",
      },
      {
        label: "Impresión",
        value: "Láser color",
      },
      {
        label: "Dúplex",
        value: "Automático",
      },
      {
        label: "Bandeja de entrada",
        value: "250 hojas",
      },
      {
        label: "Conectividad",
        value: "Red y Wi-Fi",
      },
    ],
  },
  {
    reference: "PR-7501",
    modelKey: "pr7501",
    name: "Fotocopiadora de producción B/N 75 ppm",
    category: "produccion",
    condition: "new",
    price: 38900000,
    image: "production",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: true,
      note: "Financiación directa y con entidades aliadas. Consulta por WhatsApp.",
    },
    conditionNotes: "",
    createdDaysAgo: 14,
    description: "Equipo de producción para alto volumen diario en centros de copiado.",
    highlights: [
      "75 páginas por minuto",
      "Finalizador con grapado",
      "4 bandejas de papel",
      "Hasta 225.000 páginas al mes",
    ],
    specifications: [
      {
        label: "Velocidad",
        value: "75 páginas por minuto",
      },
      {
        label: "Impresión",
        value: "Producción blanco y negro",
      },
      {
        label: "Gramaje máximo",
        value: "350 g/m²",
      },
      {
        label: "Capacidad de papel",
        value: "4.700 hojas",
      },
      {
        label: "Finalizador",
        value: "Grapado y bandejas de salida",
      },
      {
        label: "Volumen mensual recomendado",
        value: "225.000 páginas",
      },
    ],
  },
  {
    reference: "PR-7501-CN",
    modelKey: "pr7501",
    name: "Fotocopiadora de producción B/N 75 ppm",
    category: "produccion",
    condition: "like_new",
    price: 24500000,
    image: "production",
    status: "available",
    featuredForDays: null,
    promotion: {
      percent: 5,
      forDays: 10,
    },
    financing: {
      accepted: true,
      note: "",
    },
    conditionNotes: "Reacondicionada. Contador: 1.120.000 páginas. Fusor y rodillos nuevos.",
    createdDaysAgo: 6,
    description: "Equipo de producción reacondicionado para crecer sin pagar un equipo nuevo.",
    highlights: ["75 páginas por minuto", "Fusor y rodillos nuevos", "Pieza única"],
    specifications: [
      {
        label: "Velocidad",
        value: "75 páginas por minuto",
      },
      {
        label: "Impresión",
        value: "Producción blanco y negro",
      },
      {
        label: "Gramaje máximo",
        value: "350 g/m²",
      },
      {
        label: "Capacidad de papel",
        value: "4.700 hojas",
      },
      {
        label: "Finalizador",
        value: "Grapado y bandejas de salida",
      },
      {
        label: "Volumen mensual recomendado",
        value: "225.000 páginas",
      },
    ],
  },
  {
    reference: "PR-6501C",
    modelKey: "pr6501c",
    name: "Impresora de producción digital color 65 ppm",
    category: "produccion",
    condition: "new",
    price: 95000000,
    image: "production",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: true,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 25,
    description: "Producción digital a color para piezas comerciales de alto volumen.",
    highlights: [
      "65 páginas por minuto a color",
      "Papel hasta 350 g/m²",
      "Servidor de impresión incluido",
    ],
    specifications: [
      {
        label: "Velocidad",
        value: "65 páginas por minuto",
      },
      {
        label: "Impresión",
        value: "Producción digital color",
      },
      {
        label: "Gramaje máximo",
        value: "350 g/m²",
      },
      {
        label: "Capacidad de papel",
        value: "4.700 hojas",
      },
      {
        label: "Finalizador",
        value: "Grapado y bandejas de salida",
      },
      {
        label: "Volumen mensual recomendado",
        value: "195.000 páginas",
      },
    ],
  },
  {
    reference: "PR-9001-SM",
    modelKey: "pr9001",
    name: "Fotocopiadora de producción B/N 90 ppm",
    category: "produccion",
    condition: "used",
    price: 18700000,
    image: "production",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes:
      "Contador: 3.400.000 páginas. Funciona correctamente. Puerta lateral con golpe leve.",
    createdDaysAgo: 16,
    description: "Equipo de producción usado para volúmenes muy altos.",
    highlights: ["90 páginas por minuto", "Revisada en taller", "Pieza única"],
    specifications: [
      {
        label: "Velocidad",
        value: "90 páginas por minuto",
      },
      {
        label: "Impresión",
        value: "Producción blanco y negro",
      },
      {
        label: "Gramaje máximo",
        value: "350 g/m²",
      },
      {
        label: "Capacidad de papel",
        value: "4.700 hojas",
      },
      {
        label: "Finalizador",
        value: "Grapado y bandejas de salida",
      },
      {
        label: "Volumen mensual recomendado",
        value: "270.000 páginas",
      },
    ],
  },
  {
    reference: "GF-2401",
    modelKey: "gf2401",
    name: 'Plotter de gran formato 24"',
    category: "gran-formato",
    condition: "new",
    price: 6900000,
    image: "plotter",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 13,
    description: "Plotter para planos, afiches y pendones de hasta 61 cm de ancho.",
    highlights: ["24 pulgadas (61 cm)", "Rollo y hoja suelta", "Tinta pigmentada"],
    specifications: [
      {
        label: "Ancho de impresión",
        value: "24 pulgadas",
      },
      {
        label: "Tinta",
        value: "Pigmentada, 4 colores",
      },
      {
        label: "Alimentación",
        value: "Rollo y hoja suelta",
      },
      {
        label: "Conectividad",
        value: "Red y USB",
      },
      {
        label: "Uso",
        value: "Planos, afiches y pendones",
      },
    ],
  },
  {
    reference: "GF-3601",
    modelKey: "gf3601",
    name: 'Plotter de gran formato 36"',
    category: "gran-formato",
    condition: "new",
    price: 11400000,
    image: "plotter",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: true,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 19,
    description: "Plotter de 91 cm para estudios de arquitectura y centros de copiado.",
    highlights: ["36 pulgadas (91 cm)", "Rollo y hoja suelta", "Tinta pigmentada"],
    specifications: [
      {
        label: "Ancho de impresión",
        value: "36 pulgadas",
      },
      {
        label: "Tinta",
        value: "Pigmentada, 4 colores",
      },
      {
        label: "Alimentación",
        value: "Rollo y hoja suelta",
      },
      {
        label: "Conectividad",
        value: "Red y USB",
      },
      {
        label: "Uso",
        value: "Planos, afiches y pendones",
      },
    ],
  },
  {
    reference: "GF-2401-CN",
    modelKey: "gf2401",
    name: 'Plotter de gran formato 24"',
    category: "gran-formato",
    condition: "like_new",
    price: 4300000,
    image: "plotter",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "Reacondicionado. Cabezales nuevos.",
    createdDaysAgo: 8,
    description: "Plotter de 24 pulgadas reacondicionado.",
    highlights: ["Cabezales nuevos", "Probado en taller", "Pieza única"],
    specifications: [
      {
        label: "Ancho de impresión",
        value: "24 pulgadas",
      },
      {
        label: "Tinta",
        value: "Pigmentada, 4 colores",
      },
      {
        label: "Alimentación",
        value: "Rollo y hoja suelta",
      },
      {
        label: "Conectividad",
        value: "Red y USB",
      },
      {
        label: "Uso",
        value: "Planos, afiches y pendones",
      },
    ],
  },
  {
    reference: "TN-401",
    modelKey: "tn401",
    name: "Tóner negro alto rendimiento 25.000 páginas",
    category: "suministros",
    condition: "new",
    price: 289000,
    image: "toner-black",
    status: "available",
    featuredForDays: null,
    promotion: {
      percent: 15,
      forDays: 11,
    },
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 5,
    description: "Tóner para multifuncionales blanco y negro de alto volumen.",
    highlights: ["Rinde 25.000 páginas al 5 % de cobertura", "Para MF-4501 y MF-5501"],
    specifications: [
      {
        label: "Rendimiento",
        value: "25.000 páginas",
      },
      {
        label: "Color",
        value: "Negro",
      },
      {
        label: "Compatible con",
        value: "MF-4501, MF-5501",
      },
    ],
  },
  {
    reference: "TN-402",
    modelKey: "tn402",
    name: "Kit de tóner color CMYK x4",
    category: "suministros",
    condition: "new",
    price: 1180000,
    image: "toner-set",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 9,
    description: "Kit de cuatro tóneres para multifuncionales a color.",
    highlights: [
      "Cian, magenta, amarillo y negro",
      "Rinde 18.000 páginas por color",
      "Para MC-3001 y MC-3001F",
    ],
    specifications: [
      {
        label: "Contenido",
        value: "4 tóneres",
      },
      {
        label: "Rendimiento",
        value: "18.000 páginas por color",
      },
      {
        label: "Compatible con",
        value: "MC-3001, MC-3001F",
      },
    ],
  },
  {
    reference: "TN-407",
    modelKey: "tn407",
    name: "Tóner compatible negro 15.000 páginas",
    category: "suministros",
    condition: "new",
    price: 119000,
    image: "toner-black",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 4,
    description: "Tóner compatible de buen rendimiento para equipos blanco y negro.",
    highlights: ["Rinde 15.000 páginas", "Para MF-3501 y MF-4501"],
    specifications: [
      {
        label: "Rendimiento",
        value: "15.000 páginas",
      },
      {
        label: "Tipo",
        value: "Compatible",
      },
      {
        label: "Compatible con",
        value: "MF-3501, MF-4501",
      },
    ],
  },
  {
    reference: "PA-301",
    modelKey: "pa301",
    name: "Resma papel bond carta 75 g x500",
    category: "suministros",
    condition: "new",
    price: 23500,
    image: "ream",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 3,
    description: "Resma de papel bond tamaño carta para fotocopiadora e impresora.",
    highlights: ["500 hojas", "Tamaño carta", "75 g/m²"],
    specifications: [
      {
        label: "Hojas",
        value: "500",
      },
      {
        label: "Tamaño",
        value: "Carta",
      },
      {
        label: "Gramaje",
        value: "75 g/m²",
      },
    ],
  },
  {
    reference: "PA-302",
    modelKey: "pa302",
    name: "Resma papel bond oficio 75 g x500",
    category: "suministros",
    condition: "new",
    price: 27900,
    image: "ream",
    status: "available",
    featuredForDays: null,
    promotion: null,
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 3,
    description: "Resma de papel bond tamaño oficio.",
    highlights: ["500 hojas", "Tamaño oficio", "75 g/m²"],
    specifications: [
      {
        label: "Hojas",
        value: "500",
      },
      {
        label: "Tamaño",
        value: "Oficio",
      },
      {
        label: "Gramaje",
        value: "75 g/m²",
      },
    ],
  },
  {
    reference: "PA-303",
    modelKey: "pa303",
    name: "Caja de resmas carta x10",
    category: "suministros",
    condition: "new",
    price: 219000,
    image: "ream-box",
    status: "available",
    featuredForDays: null,
    promotion: {
      percent: 9,
      forDays: 15,
    },
    financing: {
      accepted: false,
      note: "",
    },
    conditionNotes: "",
    createdDaysAgo: 2,
    description: "Caja de 10 resmas carta para centros de copiado.",
    highlights: ["10 resmas de 500 hojas", "Tamaño carta", "75 g/m²"],
    specifications: [
      {
        label: "Contenido",
        value: "10 resmas (5.000 hojas)",
      },
      {
        label: "Tamaño",
        value: "Carta",
      },
      {
        label: "Gramaje",
        value: "75 g/m²",
      },
    ],
  },
];
