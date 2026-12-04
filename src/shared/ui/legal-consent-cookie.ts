import { LEGAL_VERSIONS } from "@/shared/config/store";

/*
 * Aceptación de los Términos y de la Política de privacidad al enviar un pedido. Se guarda en una
 * cookie técnica con la versión (fecha de vigencia) de cada documento: si una cambia, se vuelve a
 * preguntar. La lee el navegador, por eso no es `httpOnly`; no lleva datos personales.
 */
export const LEGAL_CONSENT_COOKIE = "aceptacion_legal";
export const LEGAL_CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export interface LegalVersions {
  readonly terms: string;
  readonly privacy: string;
}

export const CURRENT_LEGAL_VERSIONS: LegalVersions = LEGAL_VERSIONS;

/** Valor de la cookie para unas versiones dadas. */
export const legalConsentValue = (versions: LegalVersions): string =>
  encodeURIComponent(JSON.stringify({ terminos: versions.terms, privacidad: versions.privacy }));

/** `true` si las cookies (`document.cookie`) muestran que se aceptaron estas versiones. */
export function hasAcceptedVersions(cookies: string, versions: LegalVersions): boolean {
  const prefix = `${LEGAL_CONSENT_COOKIE}=`;
  const raw = cookies
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix))
    ?.slice(prefix.length);
  if (raw === undefined) return false;
  try {
    return hasAcceptedValue(decodeURIComponent(raw), versions);
  } catch {
    return false;
  }
}

/** El servidor entrega el valor ya decodificado; no se vuelve a aplicar decodeURIComponent. */
export function hasAcceptedValue(raw: string | undefined, versions: LegalVersions): boolean {
  if (raw === undefined) return false;
  try {
    const accepted: unknown = JSON.parse(raw);
    return (
      typeof accepted === "object" &&
      accepted !== null &&
      "terminos" in accepted &&
      "privacidad" in accepted &&
      accepted.terminos === versions.terms &&
      accepted.privacidad === versions.privacy
    );
  } catch {
    return false;
  }
}
