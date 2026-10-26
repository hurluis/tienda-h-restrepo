/** Datos del responsable para los Términos y la Política de privacidad. */
interface LegalInfo {
  /** Nombre comercial con el que se identifica la tienda. */
  readonly businessName: string;
  /** NIT. Mientras sea `null`, la línea no se muestra en las páginas legales. */
  readonly taxId: string | null;
  /** Nombre del titular (persona natural) o razón social. Mientras sea `null`, la línea no se muestra. */
  readonly legalName: string | null;
  /**
   * Fecha de vigencia (AAAA-MM-DD) de cada documento. También es su versión: al cambiarla, la tienda
   * vuelve a pedir la aceptación y las cotizaciones nuevas guardan la versión nueva.
   */
  readonly termsEffectiveOn: string;
  readonly privacyEffectiveOn: string;
}

const LEGAL: LegalInfo = {
  businessName: "Jorge H. Restrepo",
  // Persona natural (RUT): no tiene razón social; el titular es el responsable del tratamiento.
  taxId: "70322539-4",
  legalName: "Jorge Humberto Restrepo Marulanda",
  termsEffectiveOn: "2026-10-26",
  privacyEffectiveOn: "2026-10-20",
};

/** Versión vigente de cada documento: la aceptan el aviso de entrada y el formulario de cotización. */
export const LEGAL_VERSIONS = {
  terms: LEGAL.termsEffectiveOn,
  privacy: LEGAL.privacyEffectiveOn,
} as const;

/**
 * Datos del negocio que se muestran en la tienda (confirmados por el dueño el 2026-10-20). El número de
 * WhatsApp al que llegan los pedidos es el mismo teléfono y se configura en WHATSAPP_BUSINESS_NUMBER.
 */
export const STORE = {
  name: "Jorge H. Restrepo",
  tagline: "Soluciones en impresión digital y fotocopiado",
  city: "Medellín",
  address: "Carrera 70A # 43-29, Medellín",
  phoneDisplay: "305 295 1039",
  email: "torresrestrepo.05@gmail.com",
  /** Única red social del negocio (confirmada por el dueño). */
  instagramUrl: "https://www.instagram.com/jorgehrestrepo_/",
  hours: [
    { days: "Lunes a viernes", time: "8:00 a. m. a 6:00 p. m." },
    { days: "Sábados", time: "8:00 a. m. a 1:00 p. m." },
  ],
  /** El mismo horario, para calcular "Abierto ahora" (minutos desde la medianoche; 0 = domingo). */
  schedule: [
    { days: [1, 2, 3, 4, 5], opens: 8 * 60, closes: 18 * 60, closesLabel: "6:00 p. m." },
    { days: [6], opens: 8 * 60, closes: 13 * 60, closesLabel: "1:00 p. m." },
  ],
  /** Ubicación para el mapa esquemático. */
  directions: "Sobre la Carrera 70A, a 29 metros de la Calle 43",
  legal: LEGAL,
} as const;
