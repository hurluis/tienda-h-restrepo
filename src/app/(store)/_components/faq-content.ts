import {
  CONDITION_DESCRIPTIONS,
  CONDITION_LABELS,
  PRODUCT_CONDITIONS,
} from "@/modules/catalog/presentation";
import { STORE } from "@/shared/config/store";
import type { FaqEntry } from "@/shared/seo/faq-json-ld";

const WHAT_WE_SELL =
  "impresoras, multifuncionales y fotocopiadoras, guillotinas, laminadoras, argolladoras y perforadoras, tóneres y suministros, y papelería";

/**
 * Resumen de la tienda en frases sueltas y verificables: lo primero que leen una persona apurada y un
 * asistente de IA. Sale de la configuración de la tienda; no agrega datos nuevos.
 */
export const STORE_SUMMARY: readonly string[] = [
  `Tienda física en ${STORE.address} (${STORE.city}, Colombia). ${STORE.hours}.`,
  `Vende ${WHAT_WE_SELL}: nuevos, reacondicionados e importados de segunda.`,
  "Precios en pesos colombianos con IVA incluido. Cada ficha indica si el producto está disponible o agotado.",
  "Pedidos por WhatsApp, compra en la tienda física o cotización por correo. La web no cobra en línea.",
  `${STORE.paymentNotice} Teléfono: ${STORE.phoneDisplay}.`,
];

/** Hechos publicados en la tienda; la página y su FAQPage comparten estas respuestas. */
export const STORE_FAQ: readonly FaqEntry[] = [
  {
    question: `¿Dónde comprar impresoras, guillotinas y papelería en ${STORE.city}?`,
    answer: `En ${STORE.name}, ${STORE.address}. Vendemos ${WHAT_WE_SELL}, en condición nueva, reacondicionada o importada de segunda. ${STORE.hours}. En el catálogo ves precios con IVA y disponibilidad, y haces tu pedido por WhatsApp.`,
  },
  {
    question: `¿Venden impresoras y equipos reacondicionados o de segunda en ${STORE.city}?`,
    answer:
      "Sí. Además de productos nuevos, publicamos impresoras, multifuncionales, fotocopiadoras y otros equipos reacondicionados e importados de segunda; los ves juntos, con precio, en la página Equipos reacondicionados y de segunda. Cada ficha indica la condición, las notas sobre el estado del equipo y si está disponible o agotado.",
  },
  {
    question: "¿Conviene una fotocopiadora de segunda o una nueva para mi negocio?",
    answer:
      "Depende de tu presupuesto y del uso que le vas a dar. Una nueva trae la garantía de fábrica; una reacondicionada o importada de segunda cuesta menos y tiene la garantía que indica la ficha o que te informamos al confirmar el pedido. Compara precios y condiciones en la página Equipos reacondicionados y de segunda, y pregúntanos por WhatsApp antes de elegir.",
  },
  {
    question: "¿Venden tóner original?",
    answer:
      "Si el nombre de la ficha dice «original», es tóner original de la marca del equipo. Si no lo dice, pregúntanos por WhatsApp de qué fabricante es antes de comprar. En la ficha ves los modelos compatibles.",
  },
  {
    question: "¿Cómo sé si un producto está disponible?",
    answer:
      "Cada ficha indica si el producto está disponible o agotado y si es una pieza única. Al hacer el pedido por WhatsApp te confirmamos la disponibilidad.",
  },
  {
    question: "¿Cómo puedo comprar?",
    answer:
      "Elige un producto del catálogo y pulsa Pedir por WhatsApp, o agrega varios al carrito y pulsa Enviar pedido por WhatsApp. También puedes comprar en la tienda física. En la página no se paga en línea.",
  },
  {
    question: "¿Qué pasa cuando envío el pedido por WhatsApp?",
    answer:
      "Se abre WhatsApp con un mensaje que incluye los productos, cantidades, precios y total. Debes enviarlo para que llegue a la tienda. Por el chat confirmamos disponibilidad, forma de pago y entrega; el pedido queda confirmado cuando lo acordamos en esa conversación.",
  },
  ...PRODUCT_CONDITIONS.map((condition) => ({
    question: `¿Qué significa la condición «${CONDITION_LABELS[condition]}»?`,
    answer: CONDITION_DESCRIPTIONS[condition],
  })),
  {
    question: "¿Los precios incluyen IVA?",
    answer:
      "Sí. Los precios están en pesos colombianos e incluyen IVA. El precio del pedido es el vigente el día en que lo haces y aparece en el mensaje de WhatsApp.",
  },
  {
    question: "¿Dónde queda la tienda y cuál es el horario?",
    answer: `${STORE.name}: ${STORE.address}. ${STORE.hours}. Teléfono: ${STORE.phoneDisplay}.`,
  },
  {
    question: "¿Qué medios de pago reciben?",
    answer: `${STORE.paymentNotice} El pago se acuerda por WhatsApp o en la tienda física.`,
  },
  {
    question: "¿Hay financiamiento?",
    answer:
      "Los productos que llevan la etiqueta Acepta financiamiento pueden comprarse a plazos. Las condiciones se acuerdan por WhatsApp y están sujetas a la aprobación de quien otorgue el crédito. La página no calcula cuotas ni aprueba créditos.",
  },
  {
    question: "¿Qué garantía tiene cada producto?",
    answer:
      "Todos los productos tienen la garantía legal de la Ley 1480 de 2011. Los nuevos tienen la garantía de fábrica, en el plazo y las condiciones del fabricante. Los reacondicionados e importados de segunda tienen la garantía que se informa en la ficha o al confirmar el pedido; si un equipo usado se vende sin garantía, te lo avisamos antes de comprar. Para hacerla válida, escríbenos o visítanos con la factura o el mensaje del pedido.",
  },
  {
    question: "¿Cómo solicito una cotización por correo?",
    answer: `En Contacto puedes completar el formulario de cotización con tus datos y lo que necesitas. También puedes escribir a ${STORE.email}.`,
  },
];
