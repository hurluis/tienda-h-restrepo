import "server-only";

import { cookies } from "next/headers";

import {
  CURRENT_LEGAL_VERSIONS,
  hasAcceptedValue,
  LEGAL_CONSENT_COOKIE,
} from "@/shared/ui/legal-consent-cookie";

export const LEGAL_CONSENT_REQUIRED =
  "Para enviar tu pedido, acepta los Términos y condiciones y la Política de privacidad.";

export async function readLegalConsent(): Promise<boolean> {
  return hasAcceptedValue(
    (await cookies()).get(LEGAL_CONSENT_COOKIE)?.value,
    CURRENT_LEGAL_VERSIONS,
  );
}
