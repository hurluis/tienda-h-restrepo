import {
  CONDITION_DESCRIPTIONS,
  CONDITION_LABELS,
  PRODUCT_CONDITIONS,
} from "@/modules/catalog/presentation";
import { STORE } from "@/shared/config/store";
import type { FaqEntry } from "@/shared/seo/faq-json-ld";

/** Hechos publicados en la tienda; la página y su FAQPage comparten estas respuestas. */
export const STORE_FAQ: readonly FaqEntry[] = [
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
